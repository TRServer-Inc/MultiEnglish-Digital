# MultiEnglish Digital

MultiEnglish Year 5 için tarayıcı tabanlı kişisel çalışma görüntüleyicisi.

## Özellikler
- PDF.js ile yerel PDF görüntüleme
- Sayfa ileri/geri ve yakınlaştırma
- Sayfaya göre ses veya dijital hikâye oynatıcıları
- PDF dosyası tarayıcıda açılır; sunucuya yüklenmez

## Çalıştırma
Bir yerel web sunucusu üzerinden açın (ör. VS Code Live Server). PDF dosyasını **Kitabı aç** düğmesiyle seçin.

## Medya eşlemesi
```js
window.MULTI_ENGLISH_MEDIA = {
  "46": [{ type: "video", title: "Digital Story", src: "https://example.com/story.mp4" }],
  "48": [{ type: "audio", title: "Listening", src: "https://example.com/listening.mp3" }]
};
```

Desteklenen türler: `audio`, `video`, `link`. Sayfa numarası PDF içindeki gerçek sayfa numarasıdır. Eşlemeler `media-map.js` dosyasında tutulur.

## Telif notu
Ders kitabı PDF'sini veya telifli ses/video dosyalarını bu depoya yüklemeyin ya da herkese açık şekilde dağıtmayın. Yalnızca kullanma ve yayınlama izniniz olan medya bağlantılarını ekleyin.
