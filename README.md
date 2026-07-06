# Servis Ring

Çalışanlar için hafta sonu servis (ring) saatlerini gösteren mobil uygulama. Kullanıcı kalkış ve varış durağını seçer; uygulama o an için sıradaki servis saatlerini, her birine kalan geri sayım süresiyle birlikte listeler.

## Açıklama

Uygulama, servis hatlarına ait hafta sonu kalkış saatlerini kullanıcılara sunar. Güzergah bilgileri uygulama içine gömülü JSON verisinden okunur; herhangi bir sunucu ya da API bağlantısı bulunmaz. Kullanıcı kalkış ve varış durağını seçtiğinde, geçerli saate göre sıradaki kalkışlar kart listesi halinde gösterilir. İki ring hattı (Ring 1 ve Ring 2) birlikte değerlendirilir: bir durak çifti her iki hatta da bağlantılıysa, iki hattan gelen seferler tek listede birleştirilip saate göre sıralanır.

## Özellikler

- **Aranabilir durak seçici:** Kalkış ve varış durakları, arama kutulu bir liste ekranından seçilir. Her iki ring hattına ait tüm duraklar (yalnızca Ring 2'de bulunan `40`, `320`, `710`, `910`, `200`, `410`, `420` gibi duraklar dahil) seçilebilir. Her durak, hangi ring(ler) tarafından servis edildiğini gösteren renkli rozetlerle etiketlenir (mavi = Ring 1, yeşil = Ring 2; iki hatta da bulunan duraklarda iki rozet birden görünür).
- **Sıradaki N sefer + geri sayım:** Geçerli saate göre sıradaki 5 kalkış, her biri için kalan süre (örn. "12 dk sonra") ile kart listesi halinde gösterilir. En yakın sefer vurgulanır; 10 dakikadan az kalan seferlerin geri sayımı renkli gösterilir. Kalan süreler uygulama açıkken 30 saniyede bir tazelenir.
- **İki hattın birleştirilmesi:** Bir durak çifti hem Ring 1 hem Ring 2 tarafından servis ediliyorsa, iki hattan gelen seferler birleştirilir ve saate göre sıralanır. Yalnızca bir hattın bağladığı çiftlerde sadece o hattın seferleri listelenir.
- **Kalkış/varış değiştirme:** Tek dokunuşla kalkış ve varış durakları yer değiştirilebilir.
- **Boş / bilgi / hata durum ekranları:** Seçim yapılmadığında, aynı durak seçildiğinde, iki durak arası servis olmadığında ve bugün için sefer kalmadığında ayrı ayrı açıklayıcı ekranlar gösterilir.
- **Çevrimdışı çalışma:** Veri uygulama içine gömülüdür.
- **Türkçe arayüz.**

## Teknolojiler

- Expo (~50)
- React Native (0.73.6) + react-native-web
- React (18.2.0)
- Veri hazırlama için Python (pandas) ve Jupyter Notebook

> Not: Önceki iskelette durak seçimi için kullanılan `@react-native-picker/picker` bağımlılığı kaldırıldı; durak seçici artık arama ve ring rozetleri destekleyen özel bir bileşenle (`components/StopPicker.js`) uygulanmaktadır.

## Kurulum ve Çalıştırma

Uygulama kodu `app/` klasöründe yer alır. Önce bu klasöre geçip bağımlılıkları kurun:

```bash
cd app
npm install
```

Ardından Expo geliştirme sunucusunu başlatın:

```bash
npx expo start
```

Açılan ekrandaki seçenekler ile uygulamayı Android emülatöründe, iOS simülatöründe, fiziksel bir cihazda (Expo Go) veya web tarayıcısında çalıştırabilirsiniz. Yalnızca web için:

```bash
npm run web        # geliştirme sunucusu
npm run export:web # statik web paketini dist/ altına export eder
```

## Testler

Servis saati mantığı (iki hattın birleştirilmesi, geçerli/geçersiz güzergah ayrımı, geri sayım hesabı) için bağımsız çalışan bir test dosyası vardır:

```bash
cd app
npm test
```

Test, harici bir test koşucusuna ihtiyaç duymadan sade Node üzerinde çalışır (dosya içi küçük bir Babel dönüşümü ile).

## Veri Güncelleme

Ring saatleri, `data/RING_SAATLERI.xlsx` dosyasından üretilen JSON dosyalarından okunur. Saatler değiştiğinde:

1. Güncel saatler `data/RING_SAATLERI.xlsx` dosyasına işlenir (`HAFTA SONU` sayfası).
2. `data/DataProcessing.ipynb` not defteri çalıştırılarak `hs_ring1.json` ve `hs_ring2.json` dosyaları yeniden üretilir.
3. Üretilen JSON dosyaları `app/data/` klasörüne kopyalanır.

Güncelleme tarihi metni `app/constants.js` içinde elle güncellenir. Durakların hangi ring hattına ait olduğu bilgisi `app/data/stops.js` içindeki ring sıralamalarından türetilir.

## Proje Yapısı

```
servis-saatleri-uygulamasi/
├── data/
│   ├── DataProcessing.ipynb   # Excel -> JSON dönüştürme not defteri
│   ├── RING_SAATLERI.xlsx     # Kaynak ring saatleri
│   ├── hs_ring1.json          # Üretilen veri (Ring 1)
│   └── hs_ring2.json          # Üretilen veri (Ring 2)
└── app/
    ├── App.js                    # Ana ekran (başlık, seçim kartı, sonuç/durum alanı)
    ├── components/
    │   ├── StopPicker.js         # Aranabilir, ring rozetli durak seçici (modal)
    │   ├── DepartureList.js      # Sıradaki seferler + geri sayım kartları
    │   ├── StateScreen.js        # Boş / bilgi / hata durum ekranı
    │   └── RingBadge.js          # Ring 1 / Ring 2 renkli rozeti
    ├── data/
    │   ├── stops.js              # Durak listesi + hangi ring(ler)e ait olduğu
    │   ├── hs_ring1.json         # Uygulamanın kullandığı veri (Ring 1)
    │   └── hs_ring2.json         # Uygulamanın kullandığı veri (Ring 2)
    ├── constants.js              # Arayüz metinleri + tema (renk/ölçek) tokenları
    ├── data_retriever.js         # Sıradaki seferleri hesaplayan mantık
    ├── __tests__/
    │   └── data_retriever.test.js# Servis saati mantığı testleri
    ├── app.json                  # Expo yapılandırması
    └── package.json              # Bağımlılıklar ve komutlar
```

## Bu Sürümde Yapılan Değişiklikler

- İskelet arayüz gerçek bir uygulama gibi biçimlendirildi: renkli başlık, canlı saat, seçim kartı, sefer kartları ve durum ekranları.
- Yalnızca Ring 2'de bulunan duraklar durak seçicide açıkça seçilebilir ve ring rozetleriyle etiketlendi.
- "Sıradaki N sefer" listesi ve her sefere kalan süre (geri sayım) eklendi.
- Durak arama/filtreleme eklendi.
- Boş, aynı-durak, servis-yok ve gün-sonu durum ekranları eklendi.
- Veri katmanı, iki ring hattını doğru biçimde birleştirecek ve geçersiz güzergahları ayırt edecek şekilde yeniden yazıldı (`getUpcomingDepartures`).

## Bilinen Sınırlamalar

- **Durak isimleri:** Duraklar, basılı ring çizelgelerindeki durak/kapı kodlarıyla (`1100`, `B4`, `G1` vb.) gösterilir. Bu kodlara karşılık gelen gerçek bina/lokasyon isimleri elimizde olmadığı için uydurulmamış; kodlar olduğu gibi bırakılmıştır. Gerçek isimler sağlanırsa `app/data/stops.js` içindeki `label` alanları doldurularak arayüzde gösterilebilir.
- **Sabit veri:** Veri uygulama içine gömülüdür; güncelleme için notebook'un yeniden çalıştırılması ve JSON dosyalarının kopyalanması gerekir. Güncelleme tarihi arayüzde sabit metindir.
- **Yalnızca hafta sonu:** Veri seti yalnızca hafta sonu (`HAFTA SONU`) servis saatlerini içerir.
- **`app.json` görselleri:** İkon ve açılış ekranı görselleri (`assets/` altında) depoda bulunmayabilir; native derlemede bu görsellerin eklenmesi gerekir. Web export bu görselleri gerektirmez.
- **Doğrulama:** Kod, geliştirme ortamında tarayıcıda elle tıklanarak değil; (1) `npx expo export --platform web` ile hatasız web paketi derlenerek ve (2) veri mantığı + bileşen render'ı için çalıştırılan otomatik testlerle doğrulanmıştır (bkz. `npm test`). İlgili oturumda etkileşimli tarayıcı aracı bağlantısı olmadığı için manuel tıklama testi yapılamamıştır.
```
