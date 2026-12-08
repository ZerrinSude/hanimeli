# Hanımeli — Sunum Kılavuzu

Bu dosya sunum günü siteyi sıfırdan açmak, kapatmak ve bir şey ters giderse
hızlı çözmek için yazıldı. Komutların tamamı **proje klasöründe** çalıştırılır:

```
C:\Users\idenfit\Downloads\bitirme-odevi-integration\bitirme-odevi-integration
```

---

## 1. Sunum günü: siteyi açma (sırayla)

### Adım 1 — Docker Desktop'ı başlat
Başlat menüsünden Docker Desktop'ı aç. Sağ alttaki simge yeşil olup
**"Engine running"** yazana kadar bekle (ilk açılış 1–2 dakika sürebilir).

### Adım 2 — Elasticsearch'ü kaldır
```
npm run es:up
```
Container `restart: unless-stopped` ile tanımlı, yani Docker Desktop açılınca
genelde kendiliğinden ayağa kalkar. O durumda bu komut "already running" der,
sorun değil.

**Hazır olduğunu doğrula:**
```
docker ps
```
`hanimeli-es` satırında **`(healthy)`** görmelisin. `(health: starting)`
yazıyorsa 30–45 saniye bekle ve komutu tekrar çalıştır.

### Adım 3 — Siteyi başlat
```
npm run dev
```
`✓ Ready in ...` ve `http://localhost:3000` satırını görmelisin.

### Adım 4 — Tarayıcıda aç ve ısıt
```
http://localhost:3000
```
**Sunumdan önce şu 4 sayfayı bir kez gez:** Ana Sayfa → Üreticileri Keşfet →
bir üretici profili → Hikâyeler. Dev modunda sayfalar ilk açılışta derlendiği
için ilk tıklama 1–2 saniye sürer; önceden gezersen sunum sırasında anında
açılır.

### Opsiyonel — veriyi yenilemek gerekirse
Veritabanı ve arama indeksi zaten dolu; normalde bu adıma gerek yok.
Veriyi sıfırlamak istersen **bu sırayla**:
```
npm run seed       (Supabase'e 40 üreticiyi yeniden yazar)
npm run reindex    (Elasticsearch'ü Supabase'e göre günceller)
```
> ⚠️ `seed` sonrası `reindex` çalıştırmazsan arama eski veriyle çalışır.
> İkisi her zaman bu sırayla, birlikte.

---

## 2. Sunumdan sonra: kapatma

```
Ctrl + C          (npm run dev'in çalıştığı terminalde)
npm run es:down   (Elasticsearch container'ını kaldırır)
```
Sonra istersen Docker Desktop'ı kapat.

**Veri kaybolur mu?** Hayır.
- Üretici verisi **Supabase'de** (bulutta) duruyor.
- Elasticsearch indeksi `hanimeli-es-data` adlı **named volume**'da; `es:down`
  volume'u silmez. Yine de silinse `npm run reindex` tek komutla geri kurar.

---

## 3. Sorun çıkarsa

### "Bu site erişilemiyor" / localhost:3000 açılmıyor
`npm run dev` çalışıyor mu? Terminalde `✓ Ready` satırı var mı? Yoksa tekrar
başlat.

### Port 3000 meşgul ("address already in use")
Eski bir sunucu arka planda kalmış olabilir. En temiz çözüm, o sunucunun
çalıştığı terminale geçip **Ctrl + C** yapmaktır. Terminal kapanmışsa
aşağıdaki üç adımı PowerShell'e sırayla kopyala-yapıştır.

> ⚠️ `Get-Process node | Stop-Process -Force` **kullanma** — o komut
> bilgisayardaki *bütün* Node.js süreçlerini kapatır (başka projeler,
> açık editör araçları dahil). Aşağıdaki yöntem yalnızca 3000 portunu
> tutan süreci ve onun alt süreçlerini kapatır.

**1) Portu kim tutuyor? (kapatmadan önce bak)**
```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue |
  ForEach-Object { Get-CimInstance Win32_Process -Filter "ProcessId = $($_.OwningProcess)" } |
  Select-Object ProcessId, Name, CommandLine | Format-List
```
Çıkan `CommandLine` satırında `bitirme-odevi-integration` ve `next` geçiyorsa bu
bizim sunucumuz, kapatmak güvenli. Başka bir şey görünüyorsa kapatma —
o zaman `npm run dev -- -p 3001` ile farklı bir port kullan.

**2) Yalnızca o süreci ve alt süreçlerini kapat**
```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique |
  ForEach-Object { taskkill /PID $_ /T /F }
```

**3) Boşaldığını doğrula**
```powershell
if (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue) { "port 3000 HALA mesgul" } else { "port 3000 bos" }
```
`port 3000 bos` yazdıktan sonra `npm run dev`.

### Arama çalışıyor ama yazım hatasını affetmiyor
Elasticsearch kapalı demektir; site **yedek yola** düşmüştür. Bu bilinçli bir
tasarım: sayfa asla hata vermez, yalnızca arama basitleşir.
- Belirti: `seramk` yazınca **0 sonuç** (ES açıkken 5 sonuç gelir).
- Terminalde `[search] motor=supabase (yedek)` satırını görürsün.
- Çözüm: `docker ps` ile kontrol et, gerekirse `npm run es:up`.

### `npm run es:up` hata veriyor: "ELASTIC_PASSWORD ... tanimli olmali"
`.env.local` dosyasında `ELASTIC_PASSWORD` satırı boş. Doldur ve tekrar dene.

### Elasticsearch açılıyor ama bağlanamıyor (401 / authentication)
`.env.local`'deki `ELASTIC_PASSWORD`, container ilk kurulduğunda kaydedilen
şifreyle aynı olmalı. Şifreyi sonradan değiştirdiysen:
```
npm run es:down
docker volume rm hanimeli-es-data
npm run es:up
npm run reindex
```
> Bu, arama indeksini siler ama Supabase'deki veriye dokunmaz; `reindex`
> indeksi yeniden kurar.

### Container başlamıyor / hemen kapanıyor
Log'a bak:
```
docker logs hanimeli-es --tail 40
```
- `max virtual memory areas vm.max_map_count ... too low` görürsen:
  `docker-compose.yml` içindeki `environment:` bloğuna
  `node.store.allow_mmap: "false"` satırını ekleyip `npm run es:down` +
  `npm run es:up` yap. (Sistem ayarına dokunmaya gerek yok.)
- `memory lock` ile ilgili hata görürsen aynı blokta
  `bootstrap.memory_lock` değerini `"false"` yap.

### Üretici listesi boş geliyor / "0 üretici bulundu"
Supabase'e ulaşılamıyor olabilir:
1. İnternet bağlantını kontrol et.
2. Supabase panelini aç — **ücretsiz planda proje 7 gün hareketsiz kalırsa
   duraklatılıyor.** Duraklatılmışsa panelden **Restore / Resume** ile
   uyandır (1–2 dakika sürer), sonra sayfayı yenile.
3. Terminalde `[producers] ...` ile başlayan bir hata satırı var mı, bak.

### "Fırsatlar" bölümünde az sayıda kart görünüyor
Bu bölüm hâlâ canlı veri çekiyor ve **kapsam dışı**, ama artık çalışıyor:
eski TOBB sertifika hatası (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`) **ortadan
kalktı**, çünkü TOBB kaynağı devreden çıkarıldı. Şu anki kaynaklar KOSGEB
(canlı, hata verirse sessizce atlanıyor) ve sabit bir Hepsiburada kaydı.

Normal görünen durum: toplam 6 kayıt çekiliyor, bunlardan yalnızca
**kadın üreticilere yönelik olduğu doğrulanmış** olanlar
(`audienceStatus = "verified"`) listeleniyor — son test edildiğinde bu
**2 kart**tı. Yani az kart görmek arıza değil, kasıtlı filtrenin sonucu.
Bölümü sunumda gösterebilirsin; sorulursa "kaynak doğrulaması yapılıyor,
verinin veritabanına taşınması sunum sonrasına planlandı" denebilir.

Kart sayısı sıfırsa veya bölüm hiç gelmiyorsa internet bağlantısına bak;
kontrol için tarayıcıda `http://localhost:3000/api/opportunities`
adresini açabilirsin — `sources` alanında `KOSGEB` görmelisin.

### Bir üretici profili "Üretici bulunamadı" diyor
Adres satırındaki slug yanlış veya o kayıt `is_published = false`.
Üreticiler sayfasından karta tıklayarak git.

### `npm run dev` bir sürüm uyarısı gösterip duruyor
Artık olmaması gerekir: proje Next.js 16.4.6'ya yükseltildi, yani yükseltme
hatırlatmasının sebebi ortadan kalktı ve geçici çözüm olan
`experimental.agentUpgrade: false` satırı `next.config.ts`'ten kaldırıldı.
Yine de olursa komutu bir kez daha çalıştır; ikincide devam eder.

---

## 4. Demo verisini temizlemek

Kurgusal 40 üreticinin tamamı `is_demo = true` ile işaretli ve arayüzde
**"Örnek Profil"** etiketiyle gösteriliyor. Tek komutla silinir:
```
npm run clear-demo
```
Bu komut hem Supabase'den hem Elasticsearch'ten siler. Geri getirmek için:
```
npm run seed
npm run reindex
```

---

## 5. Hangi komut ne yapar

| Komut | İşi |
|---|---|
| `npm run dev` | Siteyi geliştirme modunda açar (localhost:3000) |
| `npm run build` | Üretim derlemesi alır (sunumda gerekmez) |
| `npm run es:up` | Elasticsearch container'ını başlatır |
| `npm run es:down` | Elasticsearch container'ını kaldırır |
| `npm run seed` | Supabase'e 40 kurgusal üreticiyi yazar (önce eskileri siler) |
| `npm run reindex` | Supabase'deki üreticileri Elasticsearch'e yazar |
| `npm run clear-demo` | `is_demo = true` kayıtları DB'den ve ES'ten siler |
| `npm run lint` | ESLint. **Şu an 2 hata veriyor** (bkz. bölüm 7) |

---

## 6. Sunumda gösterilebilecek şeyler

**Üreticiler sayfası** (`/producers`) — projenin çekirdeği:
- `uretici` yaz → Türkçe karakter olmadan da bulur (8 sonuç)
- `ÜRETİCİ` yaz → büyük harf/İ farkı sonucu değiştirmez (aynı 8 sonuç)
- `seramk` yaz → **yazım hatasını tolere eder** (5 sonuç), eşleşen kelimeler
  sarı vurgulu görünür
- Şehir menüsünü aç → her şehrin yanında **kaç sonuç olduğu** yazıyor,
  sonucu olmayanlar `(0)` ve seçilemez
- Kütahya'yı seç → Şehir menüsündeki sayılar **değişmez**, ama Sektör ve
  Ölçek menüleri Kütahya'ya daralır (facet mantığı)
- Alt kısımda sayfalama: 40 kayıt, 12'şerli, 4 sayfa
- Adres satırı filtreleri taşıyor → **bağlantı paylaşılabilir**

**Dayanıklılık gösterimi** (etkileyici bir an):
```
docker stop hanimeli-es      ← Elasticsearch'ü kapat
```
Sayfayı yenile: site **çalışmaya devam eder**, filtreler ve sayılar durur.
Terminalde `[search] motor=supabase (yedek)` yazar. Sonra:
```
docker start hanimeli-es     ← geri aç (healthy olması ~30 sn)
```
`seramk` araması yeniden 5 sonuç verir.

**Üretici profili** — 40 kaydın hepsi açılır; şehir, sektör, ölçek, hikâye,
uzmanlık alanları ve iş birliği ilgi alanları tek Supabase sorgusuyla gelir.

**Güvenlik anlatımı:**
- Veritabanında RLS açık: herkes yalnızca `is_published = true` üreticileri
  **okuyabilir**; yazma yalnızca seed script'inin service_role anahtarıyla
  mümkün (anon anahtarla `INSERT`/`DELETE` denemesi **HTTP 401** döner).
- Elasticsearch yalnızca `127.0.0.1:9200`'e bağlı, ağdan erişilemez;
  bağlantı yalnızca sunucu tarafında kurulur (`lib/search/client.ts` dosyası
  `import "server-only"` ile korumalı, yanlışlıkla tarayıcıya sızması
  derleme hatası verir).
- Arama vurgusu HTML olarak değil kendi ayracımızla geliyor ve React
  elementine çevriliyor; `dangerouslySetInnerHTML` hiç kullanılmıyor.

---

## 7. Bilinen durumlar (sunumdan önce bilmen iyi)

1. **`npm run lint` 2 hata veriyor** — `components/Navbar.tsx:31` ve
   `components/PlatformFeatures.tsx:74`. İkisi de bu çalışmadan önce de
   vardı, kapsam dışı dosyalarda. Siteyi etkilemiyor.
2. **Ana sayfadaki üretici kartlarında fotoğraf yok** — fotoğraf yükleme
   sunum sonrasına bırakıldı; kartlar üreticinin kendi renk kodunu kullanıyor.
3. **Fırsatlar bölümü canlı veri çekiyor ve çalışıyor.** TOBB kaynağı
   devreden çıkarıldığı için eski sertifika hatası artık yok; KOSGEB
   çağrısı da hata verirse sessizce atlanıyor, sayfa yine açılıyor.
   Çekilen 6 kayıttan yalnızca kadın üreticilere yönelik olduğu
   doğrulanmış olanlar listeleniyor — son testte 2 kart (bkz. bölüm 3).
4. **Next.js yükseltmesi yapıldı — bu madde kapandı.** Daha önce 16.4.2'de
   görülen iki "moderate" güvenlik kaydı (`GHSA-mfr8-8qww-v76h`,
   `GHSA-vc7v-qv4w-wrv8`) için önerilen yükseltme uygulandı: proje artık
   Next.js 16.4.6 kullanıyor ve `npm install` çıktısı
   `found 0 vulnerabilities` diyor. Geçici çözüm olan
   `experimental.agentUpgrade: false` satırı da `next.config.ts`'ten
   kaldırıldı. Küçük bir tutarsızlık kaldı: `eslint-config-next` hâlâ
   `16.4.2`'de; yalnızca `npm run lint`'i etkiler, siteyi etkilemez.
5. **Çift `package-lock.json` uyarısı artık çıkmıyor** — bu klasörün üstünde
   başka bir lockfile yok.
6. **Supabase ücretsiz plan** 7 gün hareketsizlikte projeyi duraklatıyor.
   Sunumdan bir gün önce siteyi bir kez açarak projeyi uyanık tut.

---

## 8. Kapsam dışı (sunum sonrasına planlandı)

- Giriş Yap / Üretici Ol formu ve kimlik doğrulama
- Admin / başvuru onay ekranı
- İş birlikleri, fırsatlar ve hikâyeler için veritabanı tabloları
  (bu sayfalar hâlâ kod içindeki sabit verilerle çalışıyor; hikâyeler
  sayfası üretici verisini Supabase'den okuyor)
- Scraper verisinin veritabanına yazılması
- Üretici fotoğrafı / portfolyo yükleme
- Üreticiler dışındaki sayfalarda Elasticsearch araması
