// MultiEnglish Year 5 — PDF sayfası -> medya eşlemesi.
// Kitap PDF'si depoya yüklenmez; oynatıcılar herkese açık Google Drive
// paylaşım bağlantılarından yayınlanır. Medyalar yalnızca ilgili sayfalarda görünür.

const driveAudio = (id) => `https://drive.google.com/uc?export=download&id=${id}`;
const drivePreview = (id) => `https://drive.google.com/file/d/${id}/preview`;
const driveView = (id) => `https://drive.google.com/file/d/${id}/view`;

const audio = (track, page, activity, id) => ({
  type: "audio",
  title: `Track ${track} · ${activity} · Kitap s. ${page}`,
  src: driveAudio(id),
  sourceUrl: driveView(id),
  sourceLabel: "Google Drive'da aç"
});

const story = (theme, name, id) => ({
  type: "video",
  title: `Theme ${theme} · ${name} · Digital Story`,
  src: drivePreview(id),
  sourceUrl: driveView(id),
  sourceLabel: "Hikâyeyi Google Drive'da aç"
});

window.MULTI_ENGLISH_MEDIA = {
  // Theme 1 — School Life
  "29": [story(1, "School Life", "1a3Ij22uS3rwVCE6QZNt5MEvaQp-_TJt9")],
  "30": [story(1, "School Life", "1a3Ij22uS3rwVCE6QZNt5MEvaQp-_TJt9")],
  "32": [
    audio("1.1", 31, "Activity 2-a", "1N5bgiakUbKtb3NBGFYSmNWYkF1sL-Az7"),
    audio("1.2", 31, "Activity 2-b", "1EpSKFV4zAj9GA6qh3wqekgfw8LpVEUsB")
  ],
  "33": [audio("1.3", 32, "Activity 3-a", "1FZm5WPpWuYdX731SFKiZE3v7C6c17XnX")],
  "43": [audio("1.4", 42, "Time to Practise 5", "1GdvJlGdehMLAYwfLuH1RWnCn-YKrrAxn")],

  // Theme 2 — Classroom Life
  "46": [story(2, "Classroom Life", "10qOU27SFvLMrnZ94IW_5A5Rcx8z_ocXc")],
  "47": [story(2, "Classroom Life", "10qOU27SFvLMrnZ94IW_5A5Rcx8z_ocXc")],
  "48": [
    audio("2.1", 47, "Activity 2-a", "1uuVP_N6fBDW9sVQftyog6ocS3O26PSLe"),
    audio("2.2", 47, "Activity 2-b", "1WRBP3yE7QptvHvz3UnJDosNgUvqCqbqj")
  ],
  "49": [audio("2.3", 48, "Activity 3-a", "1UaesSYYSJyYJm5bjuTB3plBQRBn3vgyT")],
  "58": [audio("2.4", 57, "Time to Practise 4", "1fQPztDHUpKeXEPLwkLsl1CXSXOBCBNCa")],

  // Theme 3 — Personal Life
  "62": [story(3, "Personal Life", "19Zbd7wVjqWO_qpM3g6Odx7EYl5tDHqHM")],
  "63": [story(3, "Personal Life", "19Zbd7wVjqWO_qpM3g6Odx7EYl5tDHqHM")],
  "64": [
    audio("3.1", 63, "Activity 2-a", "1ReWQoqA5xFGdjhv8BWNY27Q9m36V2HGQ"),
    audio("3.2", 63, "Activity 2-b", "1BI9LU-99ENi4vYbNKm_SRzM118viTQWK")
  ],
  "75": [audio("3.4", 74, "Time to Practise 5", "14VGF7gATIKtSmobg4sJKpcARugsw3p-W")],

  // Theme 4 — Family Life
  "78": [story(4, "Family Life", "1Ttv00pMBzgWTQhJamI_4pti8oMVBWlv-")],
  "79": [story(4, "Family Life", "1Ttv00pMBzgWTQhJamI_4pti8oMVBWlv-")],
  "80": [
    audio("4.1", 79, "Activity 2-a", "1spl3xIKE0mAaVggoTCZ8gutqugc-Gojl"),
    audio("4.2", 79, "Activity 2-c", "1RCTpfXykPTs0mc6qN9CwHx4dP88rA0Tp")
  ],
  "81": [audio("4.3", 80, "Activity 3-a", "1_kfJ9XL_KEcU9Q9nCGHpBcHP2F3svVDr")],
  "91": [audio("4.5", 90, "Time to Practise 3", "1tU6Q0pqt63IqZWqj6H04z_2jlQfGIhI1")]
};

// Bu eşleme şu an kaynakta bağlantısı bulunan ilk dört temayı kapsar.
// Kaynakta 3.3 ve 4.4 sesleri ile 5–8. tema medya dosyaları yayımlanmadığı
// için tahminî veya başka kitaba ait bağlantılar eklenmedi.
