
import { Suspense } from "react";
import CollaborationDetail from "@/components/CollaborationDetail";

export function generateStaticParams() {
    return [{ id: "1" }, { id: "2" }];
}

async function CollaborationContent({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    return <CollaborationDetail id={id} />;
}

export default function CollaborationPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center bg-[#F6F8FC]">
                    <p className="text-sm font-medium text-[#226A81]">
                        İş birliği ilanı yükleniyor...
                    </p>
                </main>
            }
        >
            <CollaborationContent params={params} />
        </Suspense>
    );
}
