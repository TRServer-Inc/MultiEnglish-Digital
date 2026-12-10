(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const fileInput = $("pdf-file");
  const canvas = $("pdf-canvas");
  const ctx = canvas.getContext("2d");
  const mediaMap = window.MULTI_ENGLISH_MEDIA || {};

  let pdf = null;
  let pdfUrl = null;
  let pageNumber = 1;
  let scale = 1;
  let rendering = false;
  let pendingPage = null;
  let renderTask = null;

  const pdfjs = window.pdfjsLib;
  if (pdfjs) {
    pdfjs.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  function setStatus(message) {
    $("status").textContent = message;
  }

  function addSourceLink(card, item) {
    if (!item.sourceUrl) return;
    const link = document.createElement("a");
    link.className = "media-source";
    link.href = item.sourceUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.sourceLabel || "Kaynağı aç";
    card.appendChild(link);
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
      heading.textContent = item.title || "Dinleme";
      card.appendChild(heading);

      if (item.type === "audio") {
        const player = document.createElement("audio");
        player.controls = true;
        player.preload = "none";
        player.src = item.src;
        player.setAttribute("aria-label", item.title || "Dinleme kaydı");
        player.addEventListener("error", () => {
          const note = document.createElement("p");
          note.className = "media-error";
          note.textContent = "Oynatıcı dosyayı açamadı. Google Drive bağlantısını kullanabilirsin.";
          if (!card.querySelector(".media-error")) card.insertBefore(note, player.nextSibling);
        });
        card.appendChild(player);
        addSourceLink(card, item);
      } else if (item.type === "video") {
        const frame = document.createElement("iframe");
        frame.className = "video-frame";
        frame.src = item.src;
        frame.title = item.title || "Dijital hikâye";
        frame.loading = "lazy";
        frame.allow = "autoplay; encrypted-media; picture-in-picture";
        frame.allowFullscreen = true;
        referrerPolicy(frame);
        card.appendChild(frame);
        addSourceLink(card, item);
      } else if (item.type === "link") {
        addSourceLink(card, item);
      }

      content.appendChild(card);
    }
  }

  function referrerPolicy(frame) {
    frame.referrerPolicy = "no-referrer";
  }

  async function renderPage(number) {
    if (!pdf) return;
    if (rendering) {
      pendingPage = number;
      return;
    }

    rendering = true;
    try {
      if (renderTask) {
        try { renderTask.cancel(); } catch (_) {}
        renderTask = null;
      }

      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale });
      const outputScale = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";

      renderTask = page.render({
        canvasContext: ctx,
        viewport,
        transform: outputScale !== 1
          ? [outputScale, 0, 0, outputScale, 0, 0]
          : null
      });
      await renderTask.promise;
      renderTask = null;

      pageNumber = number;
      $("page-num").textContent = String(number);
      $("page-count").textContent = String(pdf.numPages);
      $("canvas-wrap").hidden = false;
      $("empty-state").hidden = true;
      $("prev-page").disabled = number <= 1;
      $("next-page").disabled = number >= pdf.numPages;
      $("zoom-label").textContent = Math.round(scale * 100) + "%";

      renderMedia(number);
      setStatus("Sayfa " + number + " / " + pdf.numPages);
      $("canvas-wrap").scrollTop = 0;
    } catch (error) {
      if (error?.name !== "RenderingCancelledException") {
        console.error(error);
        setStatus("Sayfa görüntülenemedi: " + (error.message || "Bilinmeyen hata"));
      }
    } finally {
      rendering = false;
      if (pendingPage !== null) {
        const next = pendingPage;
        pendingPage = null;
        renderPage(next);
      }
    }
  }

  async function openPdf(file) {
    if (!file || file.type !== "application/pdf") {
      setStatus("Lütfen bir PDF dosyası seç.");
      return;
    }
    if (!pdfjs) {
      setStatus("PDF görüntüleyici yüklenemedi. İnternet bağlantını kontrol et.");
      return;
    }

    try {
      setStatus("Kitap açılıyor… Büyük PDF dosyalarında bu işlem biraz sürebilir.");
      if (pdf) {
        await pdf.destroy();
        pdf = null;
      }
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);

      pdfUrl = URL.createObjectURL(file);
      const loadingTask = pdfjs.getDocument({
        url: pdfUrl,
        useSystemFonts: true,
        disableAutoFetch: true
      });
      pdf = await loadingTask.promise;

      pageNumber = 1;
      scale = Math.min(1, 1100 / (window.innerWidth * 0.9));
      $("zoom-label").textContent = Math.round(scale * 100) + "%";
      await renderPage(pageNumber);
    } catch (error) {
      console.error(error);
      setStatus("PDF açılamadı: " + (error.message || "Dosya okunamadı."));
    }
  }

  fileInput.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) openPdf(file);
  });

  $("prev-page").addEventListener("click", () => {
    if (pageNumber > 1) renderPage(pageNumber - 1);
  });

  $("next-page").addEventListener("click", () => {
    if (pdf && pageNumber < pdf.numPages) renderPage(pageNumber + 1);
  });

  $("zoom-in").addEventListener("click", () => {
    if (!pdf) return;
    scale = Math.min(2.5, scale + 0.1);
    renderPage(pageNumber);
  });

  $("zoom-out").addEventListener("click", () => {
    if (!pdf) return;
    scale = Math.max(0.5, scale - 0.1);
    renderPage(pageNumber);
  });

  $("prev-page").disabled = true;
  $("next-page").disabled = true;

  window.addEventListener("beforeunload", () => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    if (pdf) pdf.destroy();
  });
})();
