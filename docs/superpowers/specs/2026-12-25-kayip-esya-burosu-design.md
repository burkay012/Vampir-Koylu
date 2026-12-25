# Kayıp Eşya Bürosu: tasarım

## Amaç
Google Play'de yayınlanacak, oyun içi satıştan gelir getiren bir birleştirme (merge) oyunu. Oyuncuyu
merak taşır: bu eşya ne, kimin, neden kayboldu? Önce küçük bir bölümle ilgi ölçülür, sonra büyütülür.

## Hedefler
- 10 eşyalık, baştan sona oynanabilen ilk bölüm; Türkçe, dikey telefon ekranı, internetsiz oynanır.
- Her eşya bir mektup parçası açar; 10 parça "eski memur Nazım Bey nereye kayboldu?" sırrına bağlanır.
- Enerji, ek raf ve başlangıç paketi satışı; isteğe bağlı ödüllü reklam.

## Kapsam dışı
Çok oyunculu, hesap/sunucu, iPhone, ikinci bölüm, zorunlu reklam.

## Olmaması gerekenler
- Hikâyenin ödeme duvarına takılması; rastgele ödüllü ücretli kutu; başka oyundan alınmış çizim ya da metin.

## Oynanış kuralları
- Tahta 5x7 = 35 göz. Kutuya dokunmak 1 enerji harcar, boş göze seviye 1 parça koyar.
- Aynı tür ve aynı seviye iki parça birleşip bir üst seviye olur. Eşyanın çizimi seviye arttıkça belirir.
- Kutudan %75 eşya parçası, %25 büyüteç parçası çıkar. Tamamlanmış eşya varken parça, seviye 3
  büyüteç varken ya da büyüteç kullanılmışken büyüteç çıkmaz. İkisine de gerek yoksa kutu kapalıdır.
- Her eşyada 3 ipucu: 1.si seviye 2'de, 2.si son seviyenin bir altında, 3.sü seviye 3 büyüteç kullanınca.
- Eşya tamamlanınca 3 kişiden birine verilir. Doğru: mektup parçası + 20 enerji (ilk denemede 1 yıldız).
  Yanlış: o kişi elenir, yıldız gider. Enerji cezası yoktur.
- Enerji üst sınırı 60, 2 dakikada 1 dolar. Ödül üst sınırı aşabilir; aşılınca dolum durur.

## 1. bölüm
| # | Eşya | Son seviye | Gerçek sahibi | Belirleyici iz |
|---|---|---|---|---|
| 1 | Şemsiye | 4 | Emekli öğretmen Suna | Sapına tebeşir tozu işlemiş |
| 2 | Cep saati | 4 | Makinist Rıza | Kapağında tren tarifesi kazılı |
| 3 | Oyuncak ayı | 5 | Terzi Meral | Kulağı ipek iplikle, usta işi dikilmiş |
| 4 | Fotoğraf makinesi | 5 | Balıkçı Temel | Körüğünde deniz tuzu var |
| 5 | Müzik kutusu | 5 | Saatçi Agop | Dişlisi elde kesilmiş |
| 6 | Bavul | 6 | Tiyatrocu Leyla | Astarında sahne boyası var |
| 7 | Gözlük | 6 | Postacı Halil | Camın kenarında pul zamkı var |
| 8 | Fener | 6 | Fener bekçisi Yusuf | İçinde gemi işaret kodu yazılı |
| 9 | Daktilo | 6 | Gazeteci Nermin | Şeridinde yayımlanmamış haber var |
| 10 | Pusula | 6 | Nazım Bey'in kızı Elif | Altında "Kızıma" yazılı |

Sır: Nazım Bey, büroda sahibi bulunamayan tek eşyanın kendi kayıp kızına ait olduğunu anlar ve onu aramaya
çıkar. Son sahne Elif'in gelişidir; Elif babasını hiç görmemiştir. 2. bölümün sorusu: Nazım Bey nerede?

## Yaklaşımlar
1. **Web teknolojisi + Android paketi (seçildi).** Tarayıcı bağlantısıyla hemen denenir, 2D tahtaya yeter.
2. Unity: güçlü, ama ilk sürüm için ağır ve burada görsel olarak denenmesi zor.
3. Godot: hafif, ama satış ve reklam eklentileri daha az olgun.
Oyun fikrini kullanıcı seçti; teknik yol onun görmediği, bizim verdiğimiz karardır.

## Bizim kararlarımız
- Kod bu depoda `kayip-esya/` klasöründe durur; Vampir Köylü'ye dokunulmaz.
- Çizimler bize özgü SVG'dir. Eşya başına tek çizim vardır; seviyeler onun ne kadarının göründüğüdür.
- Yanlış teslimde enerji cezası yok: ceza, oyuncuyu ödemeye itiyormuş gibi hissettirir.
- İş iki plana bölünür: (1) oynanabilir bölüm, (2) Android paketi, satış, reklam. Oyun sıkıcıysa 2'ye geçilmez.

## Benzerler
Merge dedektif oyunları ve eşya iade oyunları (ör. Is This Yours?) var. Kısa aramada ikisini birleştiren çıkmadı;
bu, olmadığının kanıtı değildir. Yayından önce isim ve benzerlik yeniden kontrol edilir.
