# Hanımeli | Sunum ve doğrulama rehberi

## Sunumdan önce

1. [Kurulum rehberindeki](README.md) ortam değişkenlerini, Supabase şemasını ve Auth dönüş adresini kontrol edin. Anahtarları projeksiyonda göstermeyin.
2. İzole sunum ortamında önceden hazırlanmış bir üretici, bir müşteri ve yayımlanmış üretici profili bulunduğunu doğrulayın. Demo verilerini sıfırlamak gerekmez.
3. Elasticsearch kullanılacaksa Docker çalışırken `npm run es:up` komutunu uygulayın. Bilinen bir üreticiyi arayıp listedeki bilgileri profil ile karşılaştırın. Sunucu günlüğünde kullanılan arama motorunu kontrol edin.
4. `npx next typegen`, `npx tsc --noEmit`, `npm run lint` ve `npm run build` çalıştırın. Başarılı derlemenin ardından `npm start` ile [uygulamayı](http://localhost:3000) açın. Geliştirme için alternatif komut `npm run dev` olur.
5. `npm audit` ve `npm audit --omit=dev` çıktılarını inceleyin. [Güvenlik notları](DEGISIKLIKLER.md) son kontrolün kapsamını açıklar.

## Önerilen gösterim akışı

| Adım | Gösterim | Beklenen davranış |
| --- | --- | --- |
| 1 | Üreticileri keşfet | Şehir, sektör ve metin filtreleriyle üretici bulunur. Kart, ilgili yayımlanmış profili açar. |
| 2 | Hikâyeler ve iş birlikleri | Hikâyeler üretici kayıtlarına gider. Örnek iş birliklerinde ilan ayrıntıları açılır. |
| 3 | Kayıt ve giriş | İki hesap rolü açıklanır. Oturumsuzken açılan korumalı sayfa için giriş sonrası dönüş kontrol edilir. |
| 4 | Üretici paneli | Üretici kendi bilgilerini görür. Müşteri hesabı panele girmeye çalıştığında profile yönlenir. |
| 5 | Mesajlar | Farklı hesaba bağlı bir üretici seçilir. Mesaj geçmişi ve okundu bilgisi incelenir. |
| 6 | Topluluk ve puan | Üretici paylaşımı, yorum, beğeni ve seviye ilişkisi anlatılır. Günlük sınırlar ve zaman ağırlığı açıklanır. |
| 7 | Fırsatlar | Alt menüden eğitim, destek ve mentorluk açılır. Kategori seçimi ve filtre temizleme gösterilir. Kaynak bağlantısı incelenir. |

Bu tablo bir kontrol planıdır. Hesap oluşturan, mesaj gönderen, okundu durumunu değiştiren ve puan kazandıran testleri yalnızca izole test ortamında yapın. İki hesap için ayrı tarayıcı profilleri kullanın.

## Sorun giderme

- **Giriş tamamlanmıyor.** E-posta doğrulamasını, Auth dönüş adresini ve kullanılan portu karşılaştırın. Başarısız kod değişiminde giriş ekranında doğrulama uyarısı beklenir.
- **Liste boş.** Filtreleri temizleyin. Supabase projesinin erişilebilirliğini ve yayımlanmış kayıtları kontrol edin. Elasticsearch kapalıyken Supabase yedek sorgusu kullanılabilir.
- **Arama eski bilgileri gösteriyor.** İndeks güncelliğini inceleyin. Yeniden indeksleme mevcut indeksi değiştirdiği için sunum sırasında hazırlıksız çalıştırmayın.
- **Fırsat sayısı değişti.** Kategori, yayımlanma durumu ve dış kaynak yanıtlarını inceleyin. Sabit bir kart sayısı beklenmez. Haberler ayrı gösterilir.
- **Temiz kurulumda LayoutProps bulunamadı.** TypeScript kontrolünden önce `npx next typegen` çalıştırın.
- **3000 portu dolu.** `npm run dev -- -p 3001` ile başka bir port seçebilir ve Auth dönüş adresini buna göre ayarlayabilirsiniz.

## Kapanış

Terminalde Ctrl+C ile uygulamayı durdurun. Sunum için başlattığınız yerel Elasticsearch hizmetini `npm run es:down` ile kapatabilirsiniz. Veri temizleme veya yeniden yükleme işlemi gerekmez.
