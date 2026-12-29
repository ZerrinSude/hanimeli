# Hanımeli | Teknik değişiklikler

## Teslim hazırlığı

Bu notlar `308d879` tabanlı teslim çalışmasını açıklar. Ana dala birleştirme veya canlı ortama dağıtım kaydı değildir.

### Bağlantılar ve hesap akışı

- İş birliği örneklerindeki sayısal üretici kimlikleri kaldırıldı. İlan ayrıntıları korunuyor. Gerçek hesapla eşleştirme doğrulanamadığından bu ilanlardan üretici profiline bağlantı verilmiyor.
- Girişten sonra profil, mesajlar, topluluk, üretici paneli ve geçerli üretici detay yollarına dönülebiliyor. Tanınmayan adreslerde ana sayfa açılıyor. Dönüş adresi yeni bir işlem başlatmıyor.
- E-posta doğrulama kodu işlenemediğinde giriş ekranında açıklama gösteriliyor.
- Mesaj göndermek için giriş isteyen üretici detay ekranı dönüş yolunu iletiyor. Genel üretici detay sorgusu yayımlanmış kayıtlarla sınırlandı.
- Fırsatlar kategorisi URL ile eşitlendi. Alt menü bağlantıları, seçim kutusu ve filtre temizleme aynı durumu kullanıyor.

### Bağımlılıklar ve kalan güvenlik kayıtları

Zorlamasız güncelleme, kilit dosyasındaki semver sürümlerini 6.3.2 ve 7.8.6 düzeyine taşıdı. Cheerio 1.2.0 korundu. Kontrol sırasında tam ve üretim audit sonuçları 10 kayıttan 9 kayda indi. Kalan 8 yüksek ve 1 orta bulgu HTML ayrıştırma ve seçici zincirinde bulunuyor.

| Bağımlılık | Kurulu sürüm | Kontrolde görülen güncel ana sürüm |
| --- | --- | --- |
| css-what | 6.2.2 | 8 |
| domutils | 3.2.2 | 4 |
| parse5 | 7.3.0 | 8 |

Üst paketlerin izin verdiği sürüm aralıklarında daha yeni sürüm bulunamadı. Dış HTML işlenirken aşırı kaynak tüketimi riski devam ediyor. Uyumlu sürümler yayımlandığında kilit dosyasını yenileyip hem doğrudan KOSGEB akışını hem iki kaynak ayrıştırıcısını tekrar sınayın. Bağımlılıkları zorla düşürmeyin.

### Kontrol kapsamı

Next.js tip üretimi, TypeScript ve üretim derlemesi geçti. ESLint hata vermedi. `AnimatedProducerCollage.tsx` içindeki standart görsel etiketi için tek performans uyarısı kaldı.

Yerel tarayıcıda ilan bağlantıları, doğrulama uyarısı, örnek oturum yanıtıyla giriş yönlendirmesi ve örnek fırsatlarla kategori geçişleri sınandı. KOSGEB ve TOBB ayrıştırıcıları yerel HTML ile kontrol edildi. Canlı hesap, e-posta, üretim veritabanı, dış kaynakların güncel HTML yapısı ve Elasticsearch indeks tutarlılığı bu testlerin kapsamı dışındadır.

## Ana sürümde bulunan bileşenler

| Bileşen | Veri ve bakım bilgisi |
| --- | --- |
| Üretici rehberi | Supabase temel kaynaktır. Elasticsearch arama indeksidir. Bağlantı hatasında Supabase sorgusu kullanılır. |
| Hesaplar ve mesajlar | Auth profilleri, konuşma katılımcıları ve mesaj erişimi migration dosyalarında tanımlıdır. |
| Topluluk | Gönderi, yorum ve beğeniler ilişkisel tablolarda tutulur. Akış SQL fonksiyonu üzerinden okunur. |
| Üretici paneli | Rol denetimi ve profil kaydetme fonksiyonu bulunur. Sayfa yenileme işlemi arama indeksini güncellemez. |
| Puanlama | Etkinlik kayıtları ve zaman ağırlıklı seviyeler 0008 ile başlar. 0009 geçmiş verileri işler, 0010 anlık yenilemeyi ekler. 0012 Türkçe düzeltmeleri içerir. |
| Duyurular | 0013 dış kaynak tablosunu tanımlar. Toplama betiği URL üzerinden kayıt günceller. Zamanlama ayrıca yapılandırılır. |

Bu teslim çalışmasında puan kuralları ve veritabanı şeması değiştirilmedi. Güncel kurulum ve işlem etkileri için [README](README.md), gösterim akışı için [sunum rehberi](SUNUM.md) kullanılabilir.
