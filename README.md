# Yan Panel

Masaüstünün kenarında duran, tek tuşla açılıp kapanan **yapılacaklar listesi + takvim** aracı.
Electron ile yazıldı; Windows, macOS ve Linux'ta çalışır.

## Özellikler
- **Kenar paneli:** ekranın sağ ya da soluna yaslanır, tam yükseklikte durur, her zaman üstte kalabilir.
- **Hızlı erişim:** `Ctrl + Alt + Boşluk` ile aç/kapat, `Esc` ile gizle, sistem tepsisi simgesi.
- **Takvim:** aylık görünüm, günlerde görev noktaları (öncelik renkli), resmî tatiller, güne tıklayıp o günün görevleri.
- **Akıllı hızlı yazım:** `yarın 15:00 rapor #iş !!`, `cuma`, `25.12`, `+3g`, `her hafta`.
- **Görevler:** öncelik, etiket, saat, tekrarlayan görevler, düzenleme, tamamlama animasyonu, günlük ilerleme halkası.
- **Hatırlatıcı:** saati gelen görev için masaüstü bildirimi.
- **Not defteri:** yazdıkların anında otomatik kaydedilir.
- **Silinmez veri:** silinen görev önce çöp kutusuna gider (geri alınabilir). Kayıtlar atomik yazılır, `.bak` kopyası ve **30 günlük otomatik yedek** tutulur. JSON dışa/içe aktarma vardır.
- Açık / koyu / otomatik tema, 7 vurgu rengi, bilgisayarla birlikte başlatma.

## Çalıştırma
```bash
npm install
npm start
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
