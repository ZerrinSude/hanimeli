-- Run the whole file in Supabase SQL Editor. Each section is one result row.
-- This reads database metadata only. It can also be run after deployment.
begin transaction isolation level repeatable read read only;

with expected_tables(schema_name, table_name) as (
    values
        ('auth', 'users'),
        ('public', 'profiles'), ('public', 'producers'),
        ('public', 'cities'), ('public', 'sectors'),
        ('public', 'producer_specialties'), ('public', 'producer_interests'),
        ('public', 'conversations'), ('public', 'messages'),
        ('public', 'community_posts'), ('public', 'community_comments'),
        ('public', 'community_likes')
), relations as (
    select e.*, c.oid, c.relkind, c.relrowsecurity as rls,
        c.relforcerowsecurity as force_rls, pg_get_userbyid(c.relowner) as owner
    from expected_tables e
    left join pg_namespace n on n.nspname = e.schema_name
    left join pg_class c on c.relnamespace = n.oid and c.relname = e.table_name
), api_roles(role_name) as (
    values ('anon'), ('authenticated'), ('service_role')
), columns as (
    select r.table_name, a.attnum, a.attname as column_name,
        format_type(a.atttypid, a.atttypmod) as data_type,
        a.attnotnull as not_null, a.attidentity as identity_kind,
        pg_get_expr(d.adbin, d.adrelid) as default_expression
    from relations r
    join pg_attribute a on a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped
    left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
    where r.schema_name = 'public'
), routines as (
    select n.nspname as schema_name, p.proname as routine_name,
        pg_get_function_identity_arguments(p.oid) as arguments,
        pg_get_userbyid(p.proowner) as owner, p.prosecdef as security_definer,
        p.proconfig as settings,
        has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
        has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
        md5(pg_get_functiondef(p.oid)) as definition_hash
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where (n.nspname = 'public' and p.proname in (
        'handle_new_user', 'get_conversation_profiles', 'get_community_feed',
        'save_producer_profile'
    )) or (n.nspname = 'auth' and p.proname = 'uid')
)
select '01_environment' as section, jsonb_build_object(
    'server_version', current_setting('server_version'),
    'current_role', current_user,
    'can_create_in_public', has_schema_privilege(current_user, 'public', 'CREATE'),
    'current_role_bypasses_rls', (select rolsuper or rolbypassrls from pg_roles where rolname = current_user),
    'history_table_exists', to_regclass('supabase_migrations.schema_migrations') is not null,
    'core_uuid_function_exists', to_regprocedure('pg_catalog.gen_random_uuid()') is not null
) as details
union all
select '02_tables', coalesce(jsonb_agg(to_jsonb(r) - 'oid' order by r.schema_name, r.table_name), '[]')
from relations r
union all
select '03_columns', coalesce(jsonb_agg(to_jsonb(c) - 'attnum' order by c.table_name, c.attnum), '[]')
from columns c
union all
select '04_constraints', coalesce(jsonb_agg(jsonb_build_object(
    'table', r.table_name, 'name', c.conname,
    'definition', pg_get_constraintdef(c.oid), 'validated', c.convalidated
) order by r.table_name, c.conname), '[]')
from relations r
join pg_constraint c on c.conrelid = r.oid
where r.schema_name = 'public'
union all
select '05_producer_indexes', coalesce(jsonb_agg(jsonb_build_object(
    'name', i.relname, 'definition', pg_get_indexdef(i.oid),
    'valid', x.indisvalid, 'ready', x.indisready
) order by i.relname), '[]')
from relations r
join pg_index x on x.indrelid = r.oid
join pg_class i on i.oid = x.indexrelid
where r.schema_name = 'public' and r.table_name = 'producers'
union all
select '06_rls_policies', coalesce(jsonb_agg(to_jsonb(p) order by p.tablename, p.policyname), '[]')
from pg_policies p
join relations r on p.schemaname = r.schema_name and p.tablename = r.table_name
where r.schema_name = 'public'
union all
select '07_effective_table_permissions', coalesce(jsonb_agg(jsonb_build_object(
    'table', r.table_name, 'role', u.role_name, 'permission', p.permission
) order by r.table_name, u.role_name, p.permission), '[]')
from relations r
cross join api_roles u
cross join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) p(permission)
where r.schema_name = 'public' and r.oid is not null
  and has_table_privilege(u.role_name, r.oid, p.permission)
union all
select '08_effective_column_only_permissions', coalesce(jsonb_agg(jsonb_build_object(
    'table', r.table_name, 'column', c.column_name, 'role', u.role_name, 'permission', p.permission
) order by r.table_name, c.column_name, u.role_name, p.permission), '[]')
from relations r
join columns c on c.table_name = r.table_name
cross join api_roles u
cross join (values ('SELECT'), ('INSERT'), ('UPDATE')) p(permission)
where r.schema_name = 'public'
  and not has_table_privilege(u.role_name, r.oid, p.permission)
  and has_column_privilege(u.role_name, r.oid, c.attnum, p.permission)
union all
select '09_routines', coalesce(jsonb_agg(to_jsonb(f) order by f.schema_name, f.routine_name, f.arguments), '[]')
from routines f
union all
select '10_triggers', coalesce(jsonb_agg(jsonb_build_object(
    'schema', r.schema_name, 'table', r.table_name, 'name', t.tgname,
    'function', t.tgfoid::regprocedure::text, 'enabled', t.tgenabled
) order by r.schema_name, r.table_name, t.tgname), '[]')
from relations r
join pg_trigger t on t.tgrelid = r.oid
where not t.tgisinternal
union all
select '11_realtime', coalesce(jsonb_agg(to_jsonb(p) order by p.tablename), '[]')
from pg_publication_tables p
join relations r on p.schemaname = r.schema_name and p.tablename = r.table_name
where p.pubname = 'supabase_realtime'
union all
select '12_truncate_grant_sources', coalesce(jsonb_agg(jsonb_build_object(
    'schema', r.schema_name,
    'table', r.table_name,
    'api_role', u.role_name,
    'grantee', case when a.grantee = 0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end,
    'source', case when a.grantee = 0 then 'public'
        when a.grantee = to_regrole(u.role_name)::oid then 'direct' else 'inherited' end
) order by r.schema_name, r.table_name, u.role_name, a.grantee), '[]')
from relations r
join pg_class c on c.oid = r.oid
cross join lateral aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a
cross join api_roles u
where u.role_name in ('anon', 'authenticated') and a.privilege_type = 'TRUNCATE'
  and case when a.grantee = 0 then true else pg_has_role(u.role_name, a.grantee, 'USAGE') end
order by section;

rollback;

-- If 01_environment reports that the history table exists, run separately:
-- select version from supabase_migrations.schema_migrations order by version;
