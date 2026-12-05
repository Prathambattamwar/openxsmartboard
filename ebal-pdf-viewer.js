(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const frame = $("phetIframe");
  const viewer = $("ebalPdfViewer");
  const canvas = $("ebalPdfCanvas");
  const ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;
  const stage = $("ebalPdfStage");
  const status = $("ebalPdfStatus");
  const pageInfo = $("ebalPdfPageInfo");
  const state = { doc:null, page:1, pages:0, zoom:1, task:null, token:0, loadToken:0 };

  if (window.pdfjsLib && pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  function setStatus(message) {
    if (!status) return;
    status.textContent = message || "";
    status.classList.toggle("hidden", !message);
  }
  function getPdfUrl(value) {
    try {
      const url = new URL(String(value || "").trim(), document.baseURI);
      const hostOk = url.hostname === "ebalbharati.in" || url.hostname.endsWith(".ebalbharati.in");
      const path = (url.pathname + url.search).toLowerCase();
      const pdfOk = /\.pdf(?:$|[?#])/.test(path) || /\/pdfs?\//.test(path) || /pdfopen\.aspx/.test(path);
      if (!hostOk || !pdfOk || !["http:", "https:"].includes(url.protocol)) return null;
      url.protocol = "https:";
      return url;
    } catch (_) { return null; }
  }
  function updateControls() {
    if (pageInfo) pageInfo.textContent = state.doc ? "Page " + state.page + " of " + state.pages : "Page 0 of 0";
    $("ebalPdfPrev").disabled = !state.doc || state.page <= 1;
    $("ebalPdfNext").disabled = !state.doc || state.page >= state.pages;
    $("ebalPdfZoomOut").disabled = !state.doc || state.zoom <= .5;
    $("ebalPdfZoomIn").disabled = !state.doc || state.zoom >= 2.5;
  }
  async function renderPage() {
    if (!state.doc || !ctx || !stage) return;
    const token = ++state.token;
    if (state.task && state.task.cancel) { try { state.task.cancel(); } catch (_) {} }
    try {
      const page = await state.doc.getPage(state.page);
      if (token !== state.token) return;
      const base = page.getViewport({ scale:1 });
      const fit = Math.min(Math.max(260, stage.clientWidth - 40) / base.width, 1.6);
      const viewport = page.getViewport({ scale:Math.max(.25, Math.min(4, fit * state.zoom)) });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
      canvas.height = Math.max(1, Math.floor(viewport.height * dpr));
      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";
      state.task = page.render({
        canvasContext:ctx, viewport,
        transform:dpr === 1 ? null : [dpr,0,0,dpr,0,0]
      });
      await state.task.promise;
      if (token === state.token) { setStatus(""); updateControls(); }
    } catch (error) {
      if (error && error.name === "RenderingCancelledException") return;
      if (token === state.token) setStatus("This textbook page could not be rendered. Please try again.");
      console.error("eBalbharati PDF render error:", error);
    }
  }
  async function openPdf(rawUrl, title) {
    const url = getPdfUrl(rawUrl);
    if (!url) return false;
    if (!window.pdfjsLib) { setStatus("The PDF reader could not load. Refresh OpenX and try again."); return true; }
    const token = ++state.loadToken;
    if (state.doc && state.doc.destroy) { try { await state.doc.destroy(); } catch (_) {} }
    state.doc = null; state.page = 1; state.pages = 0; state.zoom = 1;
    canvas.width = 0; canvas.height = 0;
    const filename = decodeURIComponent(url.pathname.split("/").pop() || "");
    const label = String(title || "").trim();
    $("ebalPdfTitle").textContent = /^(download|open|view|read)$/i.test(label) ? filename : (label || filename || "eBalbharati Textbook");
    viewer.classList.remove("hidden");
    frame.classList.add("hidden");
    setStatus("Loading textbook…");
    updateControls();
    const proxy = "https://openx-ebalbharati-backend.vercel.app/api/ebalbharati-proxy?url=" + encodeURIComponent(url.href);
    try {
      const loading = pdfjsLib.getDocument({ url:proxy, withCredentials:true });
      const doc = await loading.promise;
      if (token !== state.loadToken) { try { await doc.destroy(); } catch (_) {} return true; }
      state.doc = doc; state.pages = doc.numPages; state.page = 1;
      updateControls();
      await renderPage();
    } catch (error) {
      if (token === state.loadToken) setStatus("This eBalbharati PDF could not be loaded. Please retry.");
      console.error("eBalbharati PDF load error:", error);
    }
    return true;
  }
  function backToLibrary() { viewer.classList.add("hidden"); frame.classList.remove("hidden"); }
  function reset() {
    state.loadToken++;
    if (state.task && state.task.cancel) { try { state.task.cancel(); } catch (_) {} }
    if (state.doc && state.doc.destroy) { try { state.doc.destroy(); } catch (_) {} }
    state.doc = null; state.page = 1; state.pages = 0; state.zoom = 1;
    canvas.width = 0; canvas.height = 0; viewer.classList.add("hidden");
    setStatus(""); updateControls();
  }
  $("ebalPdfPrev").addEventListener("click", () => { if (state.doc && state.page > 1) { state.page--; renderPage(); } });
  $("ebalPdfNext").addEventListener("click", () => { if (state.doc && state.page < state.pages) { state.page++; renderPage(); } });
  $("ebalPdfZoomOut").addEventListener("click", () => { state.zoom = Math.max(.5, state.zoom / 1.15); renderPage(); });
  $("ebalPdfZoomIn").addEventListener("click", () => { state.zoom = Math.min(2.5, state.zoom * 1.15); renderPage(); });
  $("ebalPdfBack").addEventListener("click", backToLibrary);

  window.addEventListener("message", event => {
    if (!frame || event.source !== frame.contentWindow) return;
    const data = event.data || {};
    if (data.type === "OPENX_EBALBHARATI_PDF" && typeof data.url === "string") {
      openPdf(data.url, typeof data.title === "string" ? data.title : "");
    }
  });
  window.addEventListener("resize", () => { if (state.doc && !viewer.classList.contains("hidden")) renderPage(); }, { passive:true });
  window.OpenXEbalPdf = { open:openPdf, reset, backToLibrary };
})();