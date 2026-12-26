# Popeye Maze — çalışma notları

Labirent kovalamaca mobil oyunu (yatay): Popeye ıspanak yapraklarını toplar, ıspanak konservesini yiyince korsan çetesini kovalar.
Saf JavaScript + Canvas 2D (ES modülleri, derleme adımı yok), oyuncu/korsan/nesne görselleri üretilmiş alfa atlasından yüklenir; önceki kodla çizilmiş görseller güvenli yedektir. Mimari JawkGames/popeyedigdog örnek alındı.

## Kurallar
- Her değişiklikte `js/config.js` → `META.surum` artırılır (v0.01, v0.02 …). Android sürüm adı buradan okunur.
- Sadece sözdizimi kontrolü: `for f in $(find js scripts -name '*.js'); do node --check $f; done`. Ekran görüntüsü / oyunu açıp deneme yok (özel durum hariç).
- Tüm sayılar ve tablolar `js/config.js`'te: `MAZE`, `ENEMY_SPECS`, `BOOST_SPECS`, `WORLDS`, `levelSpec(n)`. Yeni düşman/güç/dünya = tabloya satır; oyun kodu tablodan okur.
- Arayüz yazıları sadece `js/lang/*.js` (16 dil; dil seçimi pencere). Yeni anahtar en+tr yeter, eksik anahtar İngilizceden gelir. Karakter adı her dilde "Popeye".
- Tarayıcıya özel şeyler (`web-only` sınıfı: tam ekran düğmesi, O tuşu, N/M test kısayolu) uygulamada kendiliğinden gizlenir (`js/platform.js`).
- Dokunmatik joystick ve güç (şimşek) düğmesi bilgisayarda da görünür.
- Ses düğmesi 3 adım: müzik kapalı → hepsi kapalı → hepsi açık (`audio.cycleSound`).
- Yükleme ekranı: kapak siyah-beyazdan soldan sağa renklenir, dolunca doğrudan ana menü.
- Android: `mobil` dalına gönderince `.github/workflows/derle.yml` APK + AAB üretir (`scripts/hazirla.js`), ortak kuruluş imza anahtarı. AAB yalnız kullanıcı isteyince.
- Karakter: yalnız 1929 çizgi roman Popeye'si (ABD'de kamu malı). Bluto 1932'de çıktı, kullanılmaz; düşmanlar özgün korsan çetesi.

## Dosyalar
- `js/maze.js` labirent üretici (tohumlu, ayna simetrik, çıkmazsız, düğüm aralığı 3 kare) · `js/actor.js` ortak kare hareketi
- `js/player.js` Popeye (yön tamponu) · `js/enemy.js` düşman durumları ve hedef seçiciler (`TARGETS`) · `js/game.js` kurallar
- `js/render.js` çizim (sabit labirent katmanı + yaprak katmanı) · `js/cizim/` kodla çizim (tema, duvar, popeye, dusmanlar, nesneler, sahne)
- `js/ui.js` + `index.html` + `css/style.css` arayüz · `js/input.js` klavye + joystick · `js/ads.js` AdMob · `js/audio.js` ses + müzik
- `tools/ikon_uret.py` uygulama simgeleri

## v0.03 ortak Jawk Games revizyonu
- `npm test` otomatik testleri çalıştırır. İlk 48 bölüm korunur; sınır yok. Seviye seçici dörtlü dünya sayfalıdır, kayıt geriye uyumludur. Yeni kayıt anahtarı kullanılmaz.
- `js/economy.js`: altın, kostüm, beceri, günlük ücretsiz ve ödüllü sandık (kesin altın miktarları). `js/economy-ui.js`: arayüz; `js/economy-words.js`: Marble’dan seçilmiş 16 dil etiketi. Reklamla ilerleme ancak kazanım SDK olayından sonra gerçekleşir.
- `js/artpack.js`: 12 Popeye pozu, 8 giysi rengi, 16 korsan pozu, 12 nesne, JPEG olmayan gerçek alfa WebP atlasları, sıcak liman arka planı; `tools/art-source` şeffaf PNG kaynakları, `tools/pack-art.py` tekrar üretir. Road tarzı menü, daha büyük mobil tuşlar, üst kenarda ses+dil.
- Gerçek cihaz/yasal mağaza testleri sahibi tarafından; paketleme veya mağaza gönderimi yalnızca açık talep.
