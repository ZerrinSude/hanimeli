# Hanımeli — Backend Değişiklikleri

Bu arşiv, projeye **Supabase (veritabanı)** ve **Elasticsearch (arama)** katmanını
ekleyen çalışmanın tüm dosyalarını içerir. Üretici verisi artık kod içindeki
sabit listeden değil veritabanından geliyor; üretici arama ve filtreleme
Elasticsearch üzerinden, Elasticsearch kapalıyken de Supabase yedek yolu
üzerinden çalışıyor.

Arşivdeki dosyalar **proje kökünden itibaren** yerleştirilmiştir; klasör yapısı
korunduğu için doğrudan proje klasörünün üzerine açılabilir.

**Arşivde olmayanlar:** `.env.local` (gizli anahtarlar), `node_modules`, `.next`.
Ayrıca üretilen ara dosyalar (`tsconfig.tsbuildinfo`, `next-env.d.ts`) da
alınmadı; ikisi de ilk `npm run dev` çağrısında kendiliğinden oluşur.

---

## 1. Yeni dosyalar

### Veritabanı şeması

| Dosya | Ne işe yarar |
|---|---|
| `supabase/migrations/0001_init.sql` | Şehir, sektör ve üretici tabloları + RLS politikaları. Supabase SQL Editor'da bir kez çalıştırılır. Okuma herkese açık ama yalnızca `is_published = true` kayıtlar için; yazma hiçbir role verilmez (yalnızca service_role anahtarı yazabilir). Tekrar çalıştırılabilir yazıldı. |

### Altyapı ve ortam

| Dosya | Ne işe yarar |
|---|---|
| `.env.example` | Gereken ortam değişkenlerinin şablonu; her satırda değerin Supabase panelinde nereden alınacağı yazıyor. Gerçek değer içermez, `.env.local` bundan kopyalanır. |
| `docker-compose.yml` | Lokal Elasticsearch 9.5.6 container'ı (tek node, Kibana yok). Port yalnızca `127.0.0.1`'e bağlı, veri named volume'da, şifre `.env.local`'den okunur. Healthcheck ile "hazır mı" durumu `docker ps` çıktısında görünür. |

### Sunucu tarafı kütüphane katmanı

| Dosya | Ne işe yarar |
|---|---|
| `lib/supabase/server.ts` | Sunucu tarafı Supabase istemcisi (anon anahtar). `server-only` ile işaretli, bağlantı tekrar kullanılması için global'de saklanır. |
| `lib/repositories/producers.ts` | Üretici verisine erişim katmanı ve tip tanımları. Sayfalar Supabase'i doğrudan çağırmaz, hepsi buradan geçer: liste, detay (slug ile), benzer üreticiler, öne çıkanlar ve filtre seçenekleri. |
| `lib/search/client.ts` | Elasticsearch istemcisi. `server-only` sayesinde bir client bileşeni yanlışlıkla import ederse derleme hata verir — ES adresi/şifresi tarayıcıya sızamaz. Ortam değişkenleri boşsa `null` döner, uygulama çökmez. Kısa timeout'lar ES kapalıyken sayfanın beklemesini önler. |
| `lib/search/indexes.ts` | Elasticsearch index şeması ve Türkçe metin analizi ayarları: apostrof temizleme, Türkçe'ye uygun küçük harf (İ/ı), stop-word, gövdeleme ve Türkçe karakter katlama (`uretici` → `üretici`). Ağ çağrısı yapmaz, hem uygulama hem script'ler import eder. |
| `lib/search/producers.ts` | Üretici aramasının kendisi: serbest metin, şehir/sektör/ölçek filtreleri, facet sayıları (her seçeneğin yanındaki sonuç sayısı), sayfalama (12'şerli) ve vurgulama. Birincil motor Elasticsearch; erişilemezse aynı sonuç şekli Supabase'den üretilir ve sayfa hata vermez. |

### Script'ler

| Dosya | Ne işe yarar |
|---|---|
| `scripts/data/demoProducers.ts` | 40 kurgusal üretici kaydı + şehir/sektör listeleri. Gerçek kişi, marka veya fotoğraf içermez; e-postalar `@example.com`. Tüm kayıtlar `is_demo = true` ile yazılır. |
| `scripts/_supabaseAdmin.ts` | Script'ler için service-role Supabase istemcisi. `.env.local`'i `dotenv` ile okur. Yalnızca `scripts/` içinden kullanılır; service_role anahtarı RLS'i baypas ettiği için uygulama kodunda hiç geçmez. |
| `scripts/_esAdmin.ts` | Script'ler için Elasticsearch istemcisi. `lib/search/client.ts`'ten ayrı duruyor, çünkü oradaki `server-only` Next.js dışında (tsx ile) çalışmaz. |
| `scripts/seed.ts` | 40 demo üreticiyi Supabase'e yazar (`npm run seed`). Tekrar çalıştırılabilir: her çalıştırmada `is_demo = true` kayıtları silip yeniden ekler. Kayıtlar toplu yazılır, tamamı 6 istek. |
| `scripts/reindex.ts` | Supabase'deki üreticileri Elasticsearch'e aktarır (`npm run reindex`). Indeksi siler, Türkçe analyzer'la yeniden kurar, belgeleri tek bulk isteğiyle yazar ve `producers` alias'ını yeni indekse çevirir. |
| `scripts/clear-demo.ts` | `is_demo = true` kayıtları hem Supabase'den hem Elasticsearch'ten siler (`npm run clear-demo`). ES erişilemezse o adımı atlar, hata vermez. |

### Arayüz bileşenleri

| Dosya | Ne işe yarar |
|---|---|
| `components/producers/ProducerFilters.tsx` | Arama kutusu ve filtre menüleri. Durum React state'i yerine URL'de tutulur (`?q=&city=&sector=&capacity=`), böylece bağlantı paylaşılabilir. Metin kutusu 300 ms debounce'lu; menülerde her seçeneğin yanında sonuç sayısı yazar, sonucu olmayanlar seçilemez. |
| `components/producers/ProducerCard.tsx` | Üretici kartı. Markup eski satır içi karttan birebir alındı; eklenenler "Örnek Profil" etiketi ve arama vurgusu. |
| `components/producers/ProducerGrid.tsx` | Kart ızgarası. Yalnızca `motion.div layout` sarmalayıcısını client tarafında tutmak için var; eski ızgara animasyonu korunuyor. |
| `components/producers/Pagination.tsx` | 12'şerli sayfalama. Stiller mevcut tasarımdan alındı; aktif filtreleri bağlantılarda korur. |
| `components/search/Highlight.tsx` | Arama vurgusunu güvenli basar. Elasticsearch'ten HTML yerine `<<<` / `>>>` ayracı isteniyor, burada gerçek React elementlerine çevriliyor — `dangerouslySetInnerHTML` hiç kullanılmıyor, HTML/script enjeksiyonu mümkün değil. |
| `components/ui/FadeIn.tsx` | Küçük giriş animasyonu sarmalayıcısı. `motion/react` client gerektirdiği için var; sayesinde sayfalar Server Component olarak kalırken mevcut animasyonlar korunuyor. |
| `components/DemoBadge.tsx` | Kurgusal kayıtların yanındaki "Örnek Profil" etiketi. Mevcut renk paletini kullanır. |
| `components/stories/StoriesList.tsx` | Hikâyeler listesi. Markup eski `app/stories/page.tsx` içinden taşındı; veri artık prop olarak Supabase'den geliyor. Bu sayfadaki arama istemci tarafında, Elasticsearch kapsamı dışında. |

### Belgeler

| Dosya | Ne işe yarar |
|---|---|
| `SUNUM.md` | Sunum günü siteyi açma/kapatma sırası, sorun giderme (port 3000, ES 401, container açılmıyor, Supabase duraklatma), komut tablosu, gösterilebilecek senaryolar ve bilinen durumlar. |
| `DEGISIKLIKLER.md` | Bu dosya. |

---

## 2. Değişen dosyalar

| Dosya | Ne değişti |
|---|---|
| `app/page.tsx` | Ana sayfa Server Component'e çevrildi; üreticiler Supabase'den okunup `Hero`, `PlatformFeatures` ve `FeaturedProducers`'a prop olarak veriliyor (önizleme için en fazla 3 kayıt). |
| `app/producers/page.tsx` | Sayfanın çekirdeği yenilendi: arama/filtre/sayfalama durumu URL'den okunuyor, sonuçlar `lib/search/producers.ts` üzerinden geliyor. Kart ve filtre markup'ı ayrı bileşenlere taşındı. |
| `app/producers/[id]/page.tsx` | Artık sabit listeden değil Supabase'den okuyor. Klasör adı `[id]` kaldı (grup projesinde yol değişmesin diye) ama parametre üreticinin slug'ını taşıyor. Benzer üreticiler de burada çekiliyor. |
| `app/stories/page.tsx` | Veri Supabase'den okunuyor; liste markup'ı `components/stories/StoriesList.tsx`'e taşındı. |
| `components/ProducerDetail.tsx` | Veri `mockProducers` yerine prop olarak geliyor. Markup ve stiller değişmedi; eklenenler "Örnek Profil" etiketi ve dolu olduğunda etkinleşen iletişim bağlantıları. |
| `components/Hero.tsx` | Önizleme kutusundaki üreticiler prop olarak alınıyor (önceden sabit listeden okunuyordu). Tasarım değişmedi. |
| `components/PlatformFeatures.tsx` | Arama önizlemesindeki üreticiler prop olarak alınıyor. Tasarım değişmedi. |
| `components/FeaturedProducers.tsx` | Üreticiler prop olarak alınıyor, "Örnek Profil" etiketi eklendi. Fotoğraf yükleme kapsam dışı olduğu için kartlar üreticinin accent rengini kullanıyor. |
| `data/mockProducers.ts` | Örnek üretici kayıtları kaldırıldı; yalnızca arayüzde kullanılan ölçek etiketleri (`capacityLabels`) kaldı. Bileşenlerin import yolları değişmesin diye dosya adı korundu. |
| `package.json` | Yeni bağımlılıklar: `@supabase/supabase-js`, `@elastic/elasticsearch`, `dotenv`, `tsx`. Yeni komutlar: `seed`, `reindex`, `clear-demo`, `es:up`, `es:down`. |
| `package-lock.json` | `npm install` sonucu güncellendi. |
| `.gitignore` | `.env*` yok sayılıyor, `.env.example` hariç tutuluyor — gizli anahtarların yanlışlıkla paylaşılmasını engeller. |
| `next.config.ts` | `experimental.agentUpgrade: false` eklendi. Next 16 her `next dev` çağrısında sürüm yükseltme hatırlatması gösterip komutu durduruyordu; dosyadaki yorumda gerekçesi ve ne zaman kaldırılacağı yazılı. |
| `AGENTS.md` | İçeriği `next dev` tarafından otomatik yazıldı (dosyanın kendi açıklamasında belirtiliyor); elle düzenlenmedi. |

---

## 3. Projeyi çalıştırmak için gereken adımlar

### Adım 1 — Dosyaları yerleştir
Arşivi proje klasörünün köküne (yani `package.json`'ın bulunduğu klasöre) aç.

### Adım 2 — Paketleri kur
```
npm install
```

### Adım 3 — `.env.local` dosyasını oluştur
`.env.example` dosyasını aynı klasöre `.env.local` adıyla kopyala ve aşağıdaki
anahtarları doldur. **Bu dosya kimseyle paylaşılmaz, arşivde de yoktur.**

| Anahtar | Değer nereden alınır |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Project Settings > Data API > Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase > Project Settings > API Keys > `anon public` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase > Project Settings > API Keys > `service_role`. **Gizli** — yalnızca `scripts/` içindeki script'ler okur, tarayıcıya hiç gönderilmez. |
| `ELASTIC_URL` | Sabit; `.env.example` içinde yazılı hâliyle bırakılır (container yalnızca localhost'a bağlı). |
| `ELASTIC_USERNAME` | Sabit; `.env.example` içinde yazılı hâliyle bırakılır. |
| `ELASTIC_PASSWORD` | Kendiniz belirleyin (en az 6 karakter). Container ilk kurulduğunda bu şifreyle açılır ve uygulama da bununla bağlanır; sonradan değiştirilirse ES volume'unun silinip yeniden kurulması gerekir (bkz. `SUNUM.md`). |

### Adım 4 — Veritabanı şemasını kur
Supabase panelinde **SQL Editor**'ı aç, `supabase/migrations/0001_init.sql`
dosyasının tamamını yapıştır ve çalıştır. Tabloları ve RLS politikalarını kurar;
tekrar çalıştırılması sorun değildir.

### Adım 5 — Docker Desktop'ı başlat
Başlat menüsünden aç ve sağ alttaki simge yeşil olup **"Engine running"**
yazana kadar bekle (ilk açılış 1–2 dakika sürebilir).

### Adım 6 — Elasticsearch'ü kaldır
```
npm run es:up
```
Hazır olduğunu doğrula:
```
docker ps
```
`hanimeli-es` satırında **`(healthy)`** görmelisin. `(health: starting)`
yazıyorsa 30–45 saniye bekleyip tekrar bak.

### Adım 7 — Veritabanını doldur
```
npm run seed
```
40 kurgusal üreticiyi Supabase'e yazar. (Veritabanı zaten doluysa bu adım
atlanabilir.)

### Adım 8 — Arama indeksini kur
```
npm run reindex
```
Supabase'deki üreticileri Elasticsearch'e yazar.

> ⚠️ `seed` ve `reindex` her zaman **bu sırayla** çalıştırılır. `seed`
> sonrası `reindex` çalıştırılmazsa arama eski veriyle çalışır.

### Adım 9 — Siteyi başlat
```
npm run dev
```
`✓ Ready in ...` satırını görünce tarayıcıda `http://localhost:3000` adresini aç.

---

### Kapatma
```
Ctrl + C          (npm run dev'in çalıştığı terminalde)
npm run es:down   (Elasticsearch container'ını kaldırır)
```

### Komut özeti

| Komut | İşi |
|---|---|
| `npm run dev` | Siteyi geliştirme modunda açar (localhost:3000) |
| `npm run build` | Üretim derlemesi alır |
| `npm run es:up` / `es:down` | Elasticsearch container'ını başlatır / kaldırır |
| `npm run seed` | Supabase'e 40 kurgusal üreticiyi yazar (önce eskileri siler) |
| `npm run reindex` | Supabase'deki üreticileri Elasticsearch'e yazar |
| `npm run clear-demo` | `is_demo = true` kayıtları DB'den ve ES'ten siler |
| `npm run lint` | ESLint |

Sunum günü akışı, sorun giderme ve bilinen durumlar için `SUNUM.md` dosyasına bakın.
