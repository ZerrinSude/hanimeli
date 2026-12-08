import { connection } from "next/server";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import PlatformFeatures from "@/components/PlatformFeatures";
import FeaturedProducers from "@/components/FeaturedProducers";
import Collaborations from "@/components/Collaborations";
import Opportunities from "@/components/Opportunities";
import ProducerStories from "@/components/ProducerStories";
import JoinCommunity from "@/components/JoinCommunity";
import Footer from "@/components/Footer";
import { getFeaturedProducers } from "@/lib/repositories/producers";

/**
 * next.config.ts'te cacheComponents açık. Veri Supabase'den canlı
 * geldiği için bu rotanın sunucuda bloklayarak render edilmesine izin
 * veriyoruz: böylece "use cache" ile eskimiş veri gösterme riski yok ve
 * tasarıma yeni bir yüklenme ekranı eklemek gerekmiyor.
 */
export const instant = false;

export default async function Home() {
  // Veri okumasını gerçek isteğe bağlar (bkz. app/producers/page.tsx).
  await connection();

  // Ana sayfadaki önizleme kutuları en fazla 3 kayıt gösterir;
  // 40 üreticinin tamamı basılmasın.
  const producers = await getFeaturedProducers(3);

  return (
    <>
      <Navbar />

      <main className="pt-20">
        <Hero producers={producers} />
        <PlatformFeatures producers={producers} />
        <FeaturedProducers producers={producers} />
        <Collaborations />
        <Opportunities />
        <ProducerStories />
        <JoinCommunity />
      </main>

      <Footer />
    </>
  );
}
