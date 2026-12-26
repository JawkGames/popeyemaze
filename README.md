# Popeye Maze

Jawk Games — yatay 2D labirent kovalamacası; dört özgün korsan, yapraklar ve ıspanak gücü.

## v0.03
- İlk 48 orijinal bölüm korunur. Sonrasında tohumlu ve kademeli zorlaşan **sonsuz bölüm sistemi**; temalar döner, bölüm sınırı yoktur.
- Road/Marble stilinde canlı liman, gerçek saydam görsel atlasları, 12 hareketli Popeye pozu, dört korsan tasarımı, 8 kalıcı kostüm rengi ve nesne ikonları. Lilita One yazı tipi; orijinal oyun motoru korunmuştur.
- Alınan bölüm altınları, reklamsız serbest tekrar, altınla veya açıkça isteğe bağlı ödüllü reklamla kıyafet/beceri ilerlemesi, günlük 1 ücretsiz ve 6 reklamlı altın sandığı, bir kez iki kat bölüm ödülü, mevcut reklamlı güç ve devam seçenekleri. Reklam zorunlu değildir.
- Üç kademeli ses (müzik+efekt, yalnız efekt, sessiz), arka plan/reklam sırasında sessizlik; 16 dil seçimi, mobil ve tarayıcı dokunmatik denetim.
- Gerçek AdMob kimlikleri korunur; yalnız UMP izin verirse reklam hazırlanır. Native ödül, SDK kazandırma olayı ve kapanıştan sonra verilir. Web reklam perdesi yalnızca yerel test simülasyonudur. İlk iki tamamlanan bölümde geçiş yok, sonraki normal geçişler en az 110 sn arayla, son ödülden sonra en az 60 sn bekler.

## Kontrol
HTTP üzerinden tarayıcıda index.html açılır. Oyunu kullanıcı manuel olarak dener; fiziksel cihaz/gerçek reklam gösterimi doğrulanmamıştır. APK/AAB derlemesi veya mağaza gönderimi yapılmadı.

`npm test`: otomatik mekanik, sonsuz bölüm doğrulaması, kayıt/ekonomi, ses ve sahte SDK üzerinden ödül akışı testleri. Tüm JS dosyaları için `node --check`.

Maze: ilk 48 haritanın orijinal tohumları; 540 ardışık + 4 uzak bölümde tüm koridorlar bağlı, zorunlu güç noktaları erişilebilir, ölü sokak yok, hız kademesi sınırlı; gerçek puan/ödül/bölüm ilerleme akışı.

Kaynak alfa PNG sayfaları `tools/art-source` dizininde; `python3 tools/pack-art.py` (Pillow + NumPy) optimize WebP oyun atlaslarını yeniden üretir. Android paketine yalnız çalışma zamanı dosyaları girer.
