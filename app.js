(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const fileInput = $("pdf-file");
  const canvas = $("pdf-canvas");
  const ctx = canvas.getContext("2d");
  const mediaMap = window.MULTI_ENGLISH_MEDIA || {};
  let pdf = null;
  let pageNumber = 1;
  let scale = 1;
  let rendering = false;
  let pendingPage = null;

  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  function setStatus(message) { $("status").textContent = message; }

  async function renderPage(number) {
    if (!pdf || rendering) { pendingPage = number; return; }
    rendering = true;
    try {
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale });
      const outputScale = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";
      await page.render({
        canvasContext: ctx,
        viewport,
        transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null
      }).promise;
      pageNumber = number;
      $("page-num").textContent = String(number);
      $("page-count").textContent = String(pdf.numPages);
      $("canvas-wrap").hidden = false;
      $("empty-state").hidden = true;
      $("prev-page").disabled = number <= 1;
      $("next-page").disabled = number >= pdf.numPages;
      renderMedia(number);
      setStatus("Sayfa " + number + " görüntüleniyor.");
    } catch (error) {
      console.error(error);
      setStatus("Sayfa görüntülenemedi: " + error.message);
    } finally {
      rendering = false;
      if (pendingPage !== null) {
        const next = pendingPage;
        pendingPage = null;
        renderPage(next);
      }
    }
  }

  function renderMedia(number) {
    const items = mediaMap[String(number)] || [];
    const empty = $("media-empty");
    const content = $("media-content");
    content.replaceChildren();
    if (!items.length) {
      empty.hidden = false;
      content.hidden = true;
      return;
    }
    empty.hidden = true;
    content.hidden = false;

    for (const item of items) {
      const card = document.createElement("section");
      card.className = "media-card";
      const heading = document.createElement("h3");
      heading.textContent = item.title || (item.type === "video" ? "Dijital hikâye" : "Dinleme");
      card.appendChild(heading);

      if (item.type === "audio" || item.type === "video") {
        const player = document.createElement(item.type);
        player.controls = true;
        player.preload = "none";
        player.src = item.src;
        if (item.type === "video") player.playsInline = true;
        card.appendChild(player);
      } else if (item.type === "link") {
        const link = document.createElement("a");
        link.href = item.src;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = item.linkText || "İçeriği aç";
        card.appendChild(link);
      }
      content.appendChild(card);
    }
  }

  fileInput.addEventListener("change", async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setStatus("Lütfen bir PDF dosyası seç.");
      return;
    }
    if (!window.pdfjsLib) {
      setStatus("PDF görüntüleyici yüklenemedi. İnternet bağlantını kontrol et.");
      return;
    }
    try {
      setStatus("PDF açılıyor…");
      const data = await file.arrayBuffer();
      pdf = await pdfjsLib.getDocument({ data }).promise;
      pageNumber = 1;
      scale = 1;
      await renderPage(pageNumber);
    } catch (error) {
      console.error(error);
      setStatus("PDF açılamadı: " + error.message);
    }
  });

  $("prev-page").addEventListener("click", () => {
    if (pdf && pageNumber > 1) renderPage(pageNumber - 1);
  });
  $("next-page").addEventListener("click", () => {
    if (pdf && pageNumber < pdf.numPages) renderPage(pageNumber + 1);
  });
  $("zoom-in").addEventListener("click", () => {
    if (!pdf) return;
    scale = Math.min(2.5, scale + 0.1);
    $("zoom-label").textContent = Math.round(scale * 100) + "%";
    renderPage(pageNumber);
  });
  $("zoom-out").addEventListener("click", () => {
    if (!pdf) return;
    scale = Math.max(0.5, scale - 0.1);
    $("zoom-label").textContent = Math.round(scale * 100) + "%";
    renderPage(pageNumber);
  });

  $("prev-page").disabled = true;
  $("next-page").disabled = true;
})();