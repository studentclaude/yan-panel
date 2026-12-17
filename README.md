# Yan Panel

Masaüstünün kenarında duran, tek tuşla açılıp kapanan **yapılacaklar listesi + takvim** aracı.
Electron ile yazıldı; Windows, macOS ve Linux'ta çalışır.

<p align="center">
  <img src="docs/masaustu.png" alt="Yan Panel masaüstünün sağ kenarında">
</p>

<p align="center">
  <img src="docs/panel-koyu.png" width="260" alt="Koyu tema">
  &nbsp;
  <img src="docs/panel-acik.png" width="260" alt="Açık tema">
  &nbsp;
  <img src="docs/ayarlar.png" width="260" alt="Ayarlar">
</p>

## Özellikler
- **Kenar paneli:** ekranın sağ ya da soluna yaslanır, tam yükseklikte durur, her zaman üstte kalabilir.
- **Hızlı erişim:** `Ctrl + Alt + Boşluk` ile aç/kapat, `Esc` ile gizle, sistem tepsisi simgesi.
- **Takvim:** aylık görünüm, günlerde görev noktaları (öncelik renkli), resmî tatiller, güne tıklayıp o günün görevleri.
- **Akıllı hızlı yazım:** `yarın 15:00 rapor #iş !!`, `cuma`, `25.12`, `+3g`, `her hafta`.
- **Görevler:** öncelik, etiket, saat, tekrarlayan görevler, düzenleme, tamamlama animasyonu, günlük ilerleme halkası.
- **Hatırlatıcı:** saati gelen görev için masaüstü bildirimi.
- **Zaman kazandıranlar:** görevi tek tıkla **bir gün ertele**, geciken görevleri **bugüne taşı**, biten görevleri toplu çöpe at; hepsi *Geri al* ile geri döner.
- **Görev notu:** her göreve çok satırlı açıklama eklenebilir.
- **Erken hatırlatma:** bildirim zamanında ya da 5 / 10 / 30 dk önce gelir.
- **Panel genişliği:** dar, normal veya geniş.
- **Arama:** başlık ve etikette ara (`Ctrl + F`), `#etiket` ile süz.
- **Not defteri:** yazdıkların anında otomatik kaydedilir.
- **Silinmez veri:** silinen görev önce çöp kutusuna gider (geri alınabilir). Kayıtlar atomik yazılır, `.bak` kopyası ve **30 günlük otomatik yedek** tutulur. JSON dışa/içe aktarma vardır.
- Açık / koyu / otomatik tema, 7 vurgu rengi, bilgisayarla birlikte başlatma.

## Windows için .exe indir
GitHub > **Actions** > *Windows exe derle* > **Run workflow**. İş bitince sayfanın altındaki
**yan-panel-windows** dosyasını indir: içinde kurulum (`Setup`) ve kurulumsuz (portable) `.exe` var.

## Çalıştırma
```bash
npm install
npm start
```

## Test
```bash
npm test
```

## Paketleme
```bash
npm run dist
```
Ya da `v1.0.0` gibi bir etiket gönderirsen GitHub Actions üç platform için kurulum dosyalarını derler.

## Veri nerede?
Tüm veri yalnızca senin bilgisayarında, uygulamanın kullanıcı klasöründe (`veri.json`) saklanır.
Ayarlar → *Veri klasörü → Aç* ile ulaşabilirsin.

Lisans: MIT

> Dini bayram tarihleri yıla göre değiştiği için `renderer/app.js` içindeki `RELIGIOUS` listesi her yıl Diyanet takvimine göre güncellenmelidir (şu an 2027).
