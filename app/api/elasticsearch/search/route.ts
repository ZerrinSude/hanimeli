
import { NextRequest, NextResponse } from "next/server";
import { searchProducers } from "@/lib/search/producers";



export async function GET(request: NextRequest) {
    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    if (!query) {
        return NextResponse.json({
            success: true,
            producers: [],
            total: 0,
        });
    }

    if (query.length > 150) {
        return NextResponse.json(
            {
                success: false,
                message: "Arama metni çok uzun.",
            },
            { status: 400 }
        );
    }

    try {
        const result = await searchProducers({
            query,
            city: "",
            sector: "",
            capacity: "",
            page: 1,
        });

        return NextResponse.json({
            success: true,
            producers: result.items,
            total: result.total,
        });
    } catch (error) {
        console.error("Üretici arama hatası:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Arama sırasında bir hata oluştu.",
            },
            { status: 500 }
        );
    }
}
