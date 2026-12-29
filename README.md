# Hanımeli

Kadın üreticilerin görünürlüğünü artırmayı, müşterilerin yerel üreticilere ulaşmasını kolaylaştırmayı ve girişimcilik fırsatlarını tek yerde sunmayı amaçlayan bir bitirme projesidir.

## Amaç ve kapsam

Hanımeli, üretici keşfi ile topluluk etkileşimini bir araya getirir. Bir müşteri şehir, sektör ve kapasite bilgileriyle üretici arayabilir, üreticinin hikâyesini okuyabilir ve hesabı bağlıysa mesaj gönderebilir. Platformda ödeme, sipariş takibi veya destek programlarına doğrudan başvuru işlemi yürütülmez.

## Kullanıcı rolleri ve mevcut özellikler

| Kullanıcı | İşlevler |
| --- | --- |
| Ziyaretçi | Yayımlanmış profilleri, hikâyeleri, iş birliği örneklerini, topluluk akışını ve fırsatları inceleme |
| Müşteri | Kişisel profil, mesajlaşma, toplulukta yorum ve beğeni |
| Üretici | Hesap işlevlerine ek olarak üretici paneli, üretici profili yönetimi, topluluk paylaşımı ve aktif kullanım seviyesi |

Kayıt sırasında seçilen rol kullanıcı profiline aktarılır. Üretici paneli sunucuda oturumu ve rolü denetler. Kişisel hesap profili ile herkese açık üretici vitrini ayrı ekranlarda yönetilir.

## Teknolojiler ve sistem mimarisi

| Katman | Teknoloji ve görev |
| --- | --- |
| Arayüz | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS |
| Uygulama | Next.js sunucu bileşenleri, sunucu eylemleri ve HTTP uçları |
| Kimlik ve veri | Supabase Auth, PostgreSQL, satır düzeyi güvenlik (RLS), SQL fonksiyonları ve tetikleyiciler |
| Arama | Elasticsearch 9, Docker Compose ve Supabase yedek sorgusu |
| Dış kaynaklar | TypeScript, Cheerio ve kaynaklara özel HTML ayrıştırıcıları |

`app/` sayfaları ve API uçlarını, `components/` ortak arayüzü içerir. `lib/repositories/` veritabanı erişimini, `lib/search/` aramayı, `lib/opportunities/` duyuru işleme ve sınıflandırmayı üstlenir. Tarayıcı kullanıcı oturumuyla çalışır. Yönetici yetkisi gerektiren bakım işlemleri `scripts/` altında ayrıdır.

Supabase temel veri kaynağıdır. Üretici araması kullanılabilir olduğunda Elasticsearch indeksinden yanıt verir. Ayrıntı ekranı üreticiyi URL'deki kısa adla (slug) Supabase üzerinden getirir.

## Kurulum ve çalıştırma

Node.js 22.17 ve npm ile kontrol edilmiştir. Git ve ayrı bir Supabase projesi gerekir. Elasticsearch için Docker Compose isteğe bağlıdır.

```powershell
git clone https://github.com/ZerrinSude/hanimeli.git
cd hanimeli
npm ci
Copy-Item .env.example .env.local
```

Kopyalama adımını yalnızca ilk kurulumda uygulayın. Mevcut ortam dosyanızı koruyun. Aşağıdaki değişkenleri yapılandırıp veritabanı kurulumunu tamamladıktan sonra çalıştırın.

```powershell
npm run dev
```

[Yerel uygulamayı açın](http://localhost:3000). E-posta doğrulaması için Supabase Auth yönlendirme ayarlarına uygulamanın gerçek adresini ve `http://localhost:3000/auth/callback` dönüş yolunu ekleyin. Farklı port veya alan adı kullanıyorsanız adresi güncelleyin.

### Ortam değişkenleri

| Değişken | Kullanım |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase proje adresi |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Tarayıcı istemcisinin anonim anahtarı. Erişim sınırlarını RLS politikaları uygular. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yetkili bakım ve veri toplama betikleri için özel anahtar |
| `ELASTIC_URL` | Yerel arama sunucusu için `http://localhost:9200` |
| `ELASTIC_USERNAME` | Elasticsearch kullanıcı adı, varsayılan `elastic` |
| `ELASTIC_PASSWORD` | Compose ve sunucu istemcisinin ortak parolası |

Özel anahtarları istemciye açmayın. Gerçek değerleri yalnızca yerel ortam dosyasında veya dağıtım ortamının gizli değişkenlerinde tutun. Repoda örnek yapılandırma paylaşılır.

### Supabase migration sırası

Yeni, izole bir Supabase projesinde [migration dizinindeki](supabase/migrations) SQL dosyalarını SQL Editor üzerinden aşağıdaki sırada uygulayın. Her adımın sonucunu kontrol edin. Mevcut bir ortamda önce uygulanmış sürümleri karşılaştırın. Özellikle geçmiş verileri işleyen adımları gelişigüzel tekrarlamayın.

| Sıra | Dosya | Kapsam |
| --- | --- | --- |
| 1 | `0001_init.sql` | Şehir, sektör, üretici ve ilişkili tablolar |
| 2 | `0002_auth.sql` | Hesap profilleri ve roller |
| 3 | `0003_messages.sql` | Konuşmalar, mesajlar ve erişim |
| 4 | `0004_message_profiles.sql` | Konuşma katılımcılarının profilleri |
| 5 | `0005_community.sql` | Gönderi, yorum ve beğeni |
| 6 | `0006_community_feed.sql` | Topluluk akışı fonksiyonu |
| 7 | `0007_producer_management.sql` | Üretici profilini kaydetme ve sahiplik |
| 8 | `0008_activity_points.sql` | Etkinlik kuralları, puan kayıtları ve seviyeler |
| 9 | `0009_backfill_activity_points.sql` | Mevcut etkinliklerden geçmiş puanları oluşturma |
| 10 | `0010_instant_score_refresh.sql` | Puan kazanıldığında üretici skorunu yenileme |
| 11 | `0012_fix_turkish_text.sql` | Türkçe içerik düzeltmeleri |
| 12 | `0013_external_opportunities.sql` | Dış kaynak duyuruları ve okuma politikaları |

`0011` kaldırılmış bir denemedir. Yerine `0012` gelir. Üretici yönetimi öncesinde [salt okunur ön kontrol](supabase/producer_management_preflight.sql) ile şemayı inceleyebilirsiniz. Boş bir şemada şehir ve sektör sözlükleri için ayrıca veri gerekir. `scripts/seed.ts` bu sözlükleri yüklerken mevcut demo üreticileri de yeniler. Paylaşılan veritabanında çalıştırmayın. Kurulum sonunda şehir ve sektör seçeneklerini, test hesaplarının rollerini ve yayımlanmış profil bulunup bulunmadığını kontrol edin.

## Elasticsearch ve yeniden indeksleme

`npm run es:up` yerel servisi başlatır. Servis hazır olduğunda ve hedef ortam doğrulandığında `npm run reindex` Supabase verilerinden üretici indeksini yeniden oluşturur. Bu işlem mevcut hedef indeksi silip yeniden kurabildiğinden yalnızca yetkili bakım sırasında kullanılmalıdır. `npm run es:down` yerel servisi durdurur.

Bağlantı yapılandırılmamışsa veya sorgu hata verirse arama Supabase'e döner. Başarılı ama eski bir indeks yanıtı bu geçişi tetiklemez. Profil güncellemelerinden sonra arama sonucunu ayrıntı ekranıyla karşılaştırın.

## Aktif kullanım puanlama sistemi

Varsayılan kurallar [0008 migration dosyasında](supabase/migrations/0008_activity_points.sql) tanımlıdır.

| Etkinlik | Puan | Sınır |
| --- | ---: | --- |
| Profili ilk kez yayımlama | 20 | Bir kez |
| Topluluk gönderisi | 5 | Günde 3 |
| Gönderiye beğeni alma | 1 | Günde 10, kendi beğenisi hariç |
| Başkasının gönderisine yorum | 3 | Gönderi başına bir kez, günde 5 farklı gönderi |
| Gelen mesaja 24 saat içinde yanıt | 3 | Her konuşma için günde bir kez |

Seviye hesabında geçmiş etkinliklerin ağırlığı 30 günde yarıya iner. Örneğin 60 gün önce kazanılan 20 puanın ağırlığı yaklaşık 5 puana düşer. Eşikler Tohum için 0, Filiz için 30, Çiçek için 80 ve Hanımeli için 200 puandır. Yeni puan kazanımı ilgili skoru yeniler. Zamana bağlı değişimi topluca yansıtmak için yetkili `npm run refresh-scores` işlemi kullanılabilir. Düzenli çalıştırma ortamda ayrıca yapılandırılır.

## Dinamik veri toplama mekanizması

1. Toplayıcı KOSGEB duyurularını ve TOBB Kadın Girişimciler Kurulu arşivini okur.
2. Kaynağa özel ayrıştırıcılar başlık, bağlantı, tarih ve varsa özeti çıkarır. Anahtar kelimeler ve kaynak bilgisi hedef kitle ve kategori değerlendirmesinde kullanılır.
3. `npm run collect-opportunities -- --dry-run` dış kaynaklara istek gönderir ve veritabanına yazmadan sonucu gösterir. Betiğin başlatılması için yönetici istemcisinin ortam ayarları gerekir.
4. Yetkili `npm run collect-opportunities` işlemi `external_opportunities` tablosuna kaynak URL'si üzerinden kayıt ekler veya mevcut kaydı günceller.
5. `/api/opportunities` yayımlanmış kayıtları, doğrudan KOSGEB sorgusunu ve uygulamada tanımlı içerikleri birleştirir. Haberler fırsatların kategori filtresinden bağımsızdır.

## Test komutları

```powershell
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
npm audit
npm audit --omit=dev
git diff --check
```

İlk komut `LayoutProps` gibi Next.js tiplerini üretir. Derleme sırasında Google yazı tipleri için ağ erişimi gerekebilir. Başarılı derlemeden sonra `npm start` ile üretim sunucusunu çalıştırabilirsiniz. İşlevsel kontroller için [sunum kontrol listesini](SUNUM.md) kullanın.

## Mevcut sınırlılıklar

- İş birlikleri örnek içerikten gelir. İlanlarla gerçek üretici hesapları arasında doğrulanmış eşleştirme yoktur.
- Dış kaynakların HTML yapısı ve erişilebilirliği değişebilir. Başvuru koşulları ve son tarihler kaynak kurumdan teyit edilmelidir.
- Arama indeksi profil kayıtlarıyla otomatik olarak eş zamanlanmaz.
- Cheerio bağımlılık zincirinde açık güvenlik kayıtları vardır. Güncel durum için iki audit komutunu çalıştırın ve [değişiklik notlarına](DEGISIKLIKLER.md) bakın.
- Derleme testleri canlı RLS politikalarını, e-posta teslimini veya iki hesap arasında mesaj alışverişini doğrulamaz.
