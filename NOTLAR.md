# Popeye Maze — oyun notları

## Oynanış
- 48 bölüm = 8 dünya × 6 bölüm (Liman, Gemi Güvertesi, Kumsal, Mercan Resifi, Gece Limanı, Buz, Volkan Adası, Korsan Kalesi).
  Her dünyanın kendi labirenti (tohum `WORLDS.seed`) ve teması; Gece Limanı karanlık (Popeye'nin çevresi görünür).
- Labirent 30×18 kare, düğümler 3 kare arayla; sol-sağ ayna simetrik, çıkmaz sokak yok, ortada korsan sığınağı, ortada iki yana açılan tünel.
- Ispanak yaprağı 10, konserve 50; konserveyle korsanlar korkar, art arda 200-400-800-1600; dördü birden +2000. 10.000'de ve sonra her 40.000'de +1 can.
- Korsanlar: kırmızı bandanalı **kovalar** (bölüm sonuna doğru hızlanır), mor üç köşe şapkalı **önünü keser** (4 kare ileri),
  mavi göz bantlı **kıskaca alır** (kırmızıyla Popeye'nin arasından), turuncu sakallı **utangaç** (7 kareden yakına gelince köşesine kaçar).
- Dağılma/kovalama sırası ve korku süresi bölüme göre (`levelSpec`): korku 7.5 sn'den 1.5 sn'ye iner, düşmanlar hızlanır, evden çıkış kısalır.
- Her bölümde 2 kez ödül yiyecek çıkar (dünyaya göre 100–5000). İlk yenen korsan güç düşürür (sıra ve kademe bölümle güçlenir, 25 sn).

## Reklam
- Geçiş: bölüm sonunda "Sonraki Bölüm"de (en az 60 sn arayla, ödüllüden sonra 45 sn yok).
- Güç menüsü (şimşek / B): uzun ödüllü = bölüm boyunca, kısa ödüllü geçiş = süreli. Güçler: hızlı bot, yaprak mıknatısı, büyük konserve, ağır çete, puan artışı, çapa kalkanı, +1 can.
- Bölüm sonu: uzun ödüllü ile bölüm puanı 2 kat. Oyun bitti: uzun = kaldığın yerden, kısa = bölüm başından 1 canla, reklamsız = dünyanın başından.

## AdMob kimlikleri (ana hesap ca-app-pub-7983529419004158, "Popeye Maze" Android)
| Tür | Kimlik |
|---|---|
| Uygulama | ca-app-pub-7983529419004158~9508356058 |
| Geçiş | ca-app-pub-7983529419004158/2733541639 |
| Ödüllü | ca-app-pub-7983529419004158/2947137930 |
| Ödüllü geçiş | ca-app-pub-7983529419004158/1420459960 |
Play Console'da uygulama henüz yok; mağaza eklenince AdMob'da uygulama bağlanıp app-ads.txt doğrulaması yapılacak.

## Kontroller
- Joystick (dokunulan yerde açılır) ya da oklar/WASD. Esc/P duraklat, B güç menüsü, O tam ekran (tarayıcı), N/M sonraki/önceki bölüm (yalnız tarayıcı testi).

## Sesler (CC0 — https://github.com/wyzowl/sfx-kit, Popeye Dig Dog'dan aynı dosyalar)
| Dosya | Kullanım |
|---|---|
| pickup | ıspanak konservesi / güç alma |
| squash | korsan yere serilir |
| ghost | serilen korsan sığınakta dirilir |
| die | Popeye yakalanır |
| clear | bölüm tamam |
| gameover | oyun bitti |
| treat | ödül yiyecek |
| shield | kalkan darbeyi karşılar |
| life | +1 can |
| click | düğmeler |
| victory | 48 bölüm bitti |
| pop, gem, warp | yedek |
Yaprak yeme sesi ve müzikler kodla üretilir (özgün).

## Sürümler
- v0.02: gerçek AdMob kimlikleri eklendi.
- v0.01: ilk sürüm — labirent üretici, 4 davranışlı korsan, 48 bölüm, güçler, reklamlar, 16 dil, kodla çizilen görseller.

## v0.03 — sonsuz liman arcade güncellemesi
- İlk 48 orijinal bölüm korunur, sonrasında deterministik ve sınırsız üretim; zorluk eğrisi güvenli üst sınırlarla artar. Menü ve ilerleme artık toplam bölüm sınırı göstermez.
- Altın bakiyesi, 8 üniforma, 4 kalıcı beceri, isteğe bağlı ödüllü reklam ilerlemesi, günlük 1 ücretsiz 80 altın + en fazla 6 ödüllü 100 altın seçeneği, bölüm altını ikiye katlama (tek sefer) ve mevcut güç/devam reklamları. Reklamsız aynı bölüm yeniden denenebilir.
- 12 farklı gövde animasyon pozu, dört korsan, 12 nesne, gerçek alpha kaynak PNG ve WebP çalışma atlası. Parlak lacivert/krem/yeşil/altın panel, Lilita One, geniş tuşlar, dil listesi ve üç ses kademesi.
- AdMob UMP izin kontrolü ve gerçek SDK ödül olayı şart; mevcut reklam birimi kimlikleri aynı. İlk iki tamamlanan bölümde normal geçiş yok. Geçiş arası 110 sn, son ödülden sonra 60 sn. Doğrudan Android/iOS paketleme yapılmadı.
