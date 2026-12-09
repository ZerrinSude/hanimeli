export default function AccountPageHeader({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <header className="mb-8 border-b border-soft-border pb-6 sm:mb-10">
            <h1 className="text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-[44px]">
                {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-text">
                {description}
            </p>
        </header>
    );
}
