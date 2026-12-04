/* OpenX Smartboard — eBalbharati PDF tabs on the whiteboard canvas.
   Captures eBalbharati links opened by the parent app and renders PDFs in a
   movable canvas document. No split-screen and no browser tab for captured links. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const viewer = $('openxEbookViewer');
  if (!viewer || viewer.dataset.openxCanvasReady === 'true') return;
  viewer.dataset.openxCanvasReady = 'true';

  const els = {
    drag: $('openxEbookDragHandle'), tabs: $('openxEbookTabs'), title: $('openxEbookTitle'),
    url: $('openxEbookUrl'), stage: $('openxEbookStage'), pdfPane: $('openxEbookPdfPane'),
    canvas: $('openxEbookCanvas'), pdfFrame: $('openxEbookPdfFrame'),
    libraryPane: $('openxEbookLibraryPane'), libraryFrame: $('openxEbookLibraryFrame'),
    empty: $('openxEbookEmpty'), status: $('openxEbookStatus'), prev: $('openxEbookPrev'),
    next: $('openxEbookNext'), pageInfo: $('openxEbookPageInfo'),
    zoomOut: $('openxEbookZoomOut'), zoomIn: $('openxEbookZoomIn')
  };
  const ctx = els.canvas ? els.canvas.getContext('2d', { alpha: false }) : null;
  const state = { tabs: [], activeId: null, nextId: 0, zIndex: 9500 };
  const PDF_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  if (window.pdfjsLib && pdfjsLib.GlobalWorkerOptions) pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER;

  function getUrl(value) {
    try {
      const url = new URL(String(value || '').trim(), document.baseURI);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
      return url;
    } catch (_) { return null; }
  }
  function isEbalHost(url) {
    return !!url && (url.hostname === 'ebalbharati.in' || url.hostname.endsWith('.ebalbharati.in'));
  }
  function isPdfUrl(url) {
    if (!url) return false;
    const pathAndQuery = (url.pathname + url.search).toLowerCase();
    return /\.pdf(?:$|[?#])/.test(pathAndQuery) || /\/pdfs?\//.test(pathAndQuery) ||
      /pdfopen\.aspx/.test(pathAndQuery) || /download.?pdf|pdf.?download/.test(pathAndQuery);
  }
  function normalizeSourceUrl(value) {
    const url = getUrl(value);
    if (!url || !isEbalHost(url)) return null;
    url.protocol = 'https:';
    return url;
  }
  function proxyUrl(value) {
    const source = normalizeSourceUrl(value);
    if (!source) return null;
    return new URL('/api/ebalbharati-proxy?url=' + encodeURIComponent(source.href), location.origin).href;
  }
  function titleFromUrl(url, supplied) {
    if (supplied && !/^(download|open|view|read)$/i.test(String(supplied).trim())) return String(supplied).trim().slice(0, 90);
    const file = decodeURIComponent(url.pathname.split('/').pop() || '').replace(/\.pdf$/i, '');
    return file || 'eBalbharati textbook';
  }
  function getActive() { return state.tabs.find(tab => tab.id === state.activeId) || null; }
  function showViewer() {
    viewer.classList.remove('hidden');
    viewer.setAttribute('aria-hidden', 'false');
    viewer.style.zIndex = String(++state.zIndex);
  }
  function hideViewer() {
    viewer.classList.add('hidden');
    viewer.setAttribute('aria-hidden', 'true');
  }
  function showStatus(message) {
    if (!els.status) return;
    els.status.textContent = message || '';
    els.status.classList.toggle('hidden', !message);
  }
  function renderTabs() {
    if (!els.tabs) return;
    els.tabs.replaceChildren();
    state.tabs.forEach(tab => {
      const wrapper = document.createElement('div');
      wrapper.className = 'openx-ebook-tab' + (tab.id === state.activeId ? ' active' : '');
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'openx-ebook-tab-title';
      select.textContent = tab.title;
      select.title = tab.title;
      select.dataset.ebookSelect = tab.id;
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'openx-ebook-tab-close';
      close.textContent = '×';
      close.title = 'Close ' + tab.title;
      close.setAttribute('aria-label', 'Close ' + tab.title);
      close.dataset.ebookCloseTab = tab.id;
      wrapper.append(select, close);
      els.tabs.appendChild(wrapper);
    });
  }
  function setPageControls(tab) {
    if (!els.pageInfo) return;
    if (!tab) {
      els.pageInfo.textContent = 'Select a textbook';
      els.prev.disabled = true; els.next.disabled = true;
      els.zoomIn.disabled = true; els.zoomOut.disabled = true;
      return;
    }
    if (tab.type === 'library') {
      els.pageInfo.textContent = 'Official library';
      els.prev.disabled = true; els.next.disabled = true;
      els.zoomIn.disabled = true; els.zoomOut.disabled = true;
      return;
    }
    if (tab.loading) els.pageInfo.textContent = 'Loading PDF…';
    else if (tab.fallback) els.pageInfo.textContent = 'PDF view';
    else if (tab.error) els.pageInfo.textContent = 'Could not load';
    else els.pageInfo.textContent = 'Page ' + tab.page + ' of ' + (tab.pages || '—');
    els.prev.disabled = tab.loading || tab.fallback || tab.page <= 1;
    els.next.disabled = tab.loading || tab.fallback || !tab.pages || tab.page >= tab.pages;
    els.zoomIn.disabled = tab.loading || tab.fallback || !!tab.error;
    els.zoomOut.disabled = tab.loading || tab.fallback || !!tab.error;
  }
  function activateTab(id) {
    const tab = state.tabs.find(item => item.id === id);
    if (!tab) return;
    state.activeId = id;
    renderTabs(); showViewer(); showStatus('');
    if (els.empty) els.empty.classList.add('hidden');
    if (els.pdfPane) els.pdfPane.classList.toggle('hidden', tab.type !== 'pdf' || tab.fallback || !!tab.error);
    if (els.pdfFrame) {
      els.pdfFrame.classList.toggle('hidden', tab.type !== 'pdf' || !tab.fallback);
      if (tab.type === 'pdf' && tab.fallback && els.pdfFrame.src !== tab.url) els.pdfFrame.src = tab.url;
    }
    if (els.libraryPane) {
      els.libraryPane.classList.toggle('hidden', tab.type !== 'library');
      if (tab.type === 'library' && els.libraryFrame && els.libraryFrame.src !== tab.url) els.libraryFrame.src = tab.url;
    }
    if (els.title) els.title.textContent = tab.type === 'library' ? 'eBalbharati Library' : tab.title;
    if (els.url && tab.type === 'pdf') els.url.value = tab.url;
    setPageControls(tab);
    if (tab.type === 'pdf' && tab.doc && !tab.fallback) renderActivePage();
    else if (tab.type === 'pdf' && tab.error) showStatus(tab.error);
  }
  function addTab(type, url, title) {
    const existing = state.tabs.find(tab => tab.type === type && tab.url === url);
    if (existing) { activateTab(existing.id); return existing; }
    const tab = {
      id: 'openx-book-' + (++state.nextId), type, url,
      title: titleFromUrl(new URL(url), title), page: 1, pages: 0, zoom: 1,
      doc: null, task: null, loading: false, error: '', fallback: false, renderTask: null, renderToken: 0
    };
    state.tabs.push(tab); renderTabs(); activateTab(tab.id);
    return tab;
  }
  function openLibrary(urlValue) {
    const sourceUrl = normalizeSourceUrl(urlValue || 'https://books.ebalbharati.in/ebook.aspx');
    if (!sourceUrl) { showStatus('The official eBalbharati library address is not valid.'); return; }
    const embeddedUrl = proxyUrl(sourceUrl.href);
    const tab = addTab('library', embeddedUrl, 'eBalbharati Library');
    if (els.libraryFrame) {
      els.libraryFrame.setAttribute('sandbox', 'allow-scripts allow-forms');
      if (els.libraryFrame.src !== embeddedUrl) els.libraryFrame.src = embeddedUrl;
    }
    activateTab(tab.id);
    showStatus('');
  }
  async function openPdf(urlValue, title) {
    const sourceUrl = normalizeSourceUrl(urlValue);
    if (!sourceUrl || !isPdfUrl(sourceUrl)) {
      showStatus('Please provide a direct PDF link from the official eBalbharati website.');
      return;
    }
    const embeddedUrl = proxyUrl(sourceUrl.href);
    const tab = addTab('pdf', embeddedUrl, titleFromUrl(sourceUrl, title));
    if (tab.doc || tab.loading || tab.fallback) { activateTab(tab.id); return; }
    if (!window.pdfjsLib) {
      tab.error = 'The PDF.js library is unavailable. Check the internet connection and reload OpenX.';
      activateTab(tab.id); return;
    }
    tab.loading = true; tab.error = '';
    activateTab(tab.id); setPageControls(tab); showStatus('Loading ' + tab.title + '…');
    try {
      const loadingTask = pdfjsLib.getDocument({ url: embeddedUrl, withCredentials: false });
      tab.task = loadingTask;
      const doc = await loadingTask.promise;
      if (!state.tabs.includes(tab)) { await doc.destroy(); return; }
      tab.doc = doc; tab.pages = doc.numPages; tab.page = 1; tab.loading = false; tab.error = ''; tab.fallback = false;
      showStatus(''); activateTab(tab.id); await renderActivePage();
    } catch (error) {
      tab.loading = false; tab.error = ''; tab.fallback = true; tab.task = null;
      activateTab(tab.id);
      showStatus('PDF.js could not render this file. OpenX is trying the same PDF in its embedded document view.');
      if (els.pdfFrame) els.pdfFrame.src = embeddedUrl;
      console.warn('OpenX eBalbharati PDF.js load failed; using in-app PDF frame:', error);
    }
  }
  async function renderActivePage() {
    const tab = getActive();
    if (!tab || tab.type !== 'pdf' || !tab.doc || !ctx || tab.fallback) return;
    const token = ++tab.renderToken;
    if (tab.renderTask && typeof tab.renderTask.cancel === 'function') {
      try { tab.renderTask.cancel(); } catch (_) {}
    }
    try {
      const page = await tab.doc.getPage(tab.page);
      if (token !== tab.renderToken || getActive() !== tab) return;
      const base = page.getViewport({ scale: 1 });
      const availableWidth = Math.max(260, (els.stage?.clientWidth || 640) - 34);
      const fitScale = Math.min(availableWidth / base.width, 1.45);
      const scale = Math.max(0.25, Math.min(3, fitScale * tab.zoom));
      const viewport = page.getViewport({ scale });
      const outputScale = Math.min(window.devicePixelRatio || 1, 2);
      els.canvas.width = Math.max(1, Math.floor(viewport.width * outputScale));
      els.canvas.height = Math.max(1, Math.floor(viewport.height * outputScale));
      els.canvas.style.width = Math.floor(viewport.width) + 'px';
      els.canvas.style.height = Math.floor(viewport.height) + 'px';
      const renderTask = page.render({
        canvasContext: ctx, viewport,
        transform: outputScale === 1 ? null : [outputScale, 0, 0, outputScale, 0, 0]
      });
      tab.renderTask = renderTask;
      await renderTask.promise;
      if (token === tab.renderToken && getActive() === tab) { setPageControls(tab); showStatus(''); }
    } catch (error) {
      if (error && error.name === 'RenderingCancelledException') return;
      if (token === tab.renderToken) showStatus('This PDF page could not be rendered: ' + (error.message || 'Unknown rendering error'));
    }
  }
  async function closeTab(id) {
    const index = state.tabs.findIndex(tab => tab.id === id);
    if (index < 0) return;
    const [tab] = state.tabs.splice(index, 1);
    if (tab.renderTask && typeof tab.renderTask.cancel === 'function') { try { tab.renderTask.cancel(); } catch (_) {} }
    if (tab.doc && typeof tab.doc.destroy === 'function') { try { await tab.doc.destroy(); } catch (_) {} }
    if (tab.task && typeof tab.task.destroy === 'function' && !tab.doc) { try { await tab.task.destroy(); } catch (_) {} }
    if (tab.type === 'library' && els.libraryFrame) els.libraryFrame.src = 'about:blank';
    if (state.activeId === id) {
      state.activeId = null;
      const next = state.tabs[Math.max(0, index - 1)] || state.tabs[0];
      if (next) activateTab(next.id);
      else {
        renderTabs();
        if (els.title) els.title.textContent = 'eBalbharati e-Books';
        if (els.empty) els.empty.classList.remove('hidden');
        if (els.pdfPane) els.pdfPane.classList.add('hidden');
        if (els.pdfFrame) { els.pdfFrame.classList.add('hidden'); els.pdfFrame.src = 'about:blank'; }
        if (els.libraryPane) els.libraryPane.classList.add('hidden');
        if (els.canvas) { els.canvas.width = 0; els.canvas.height = 0; }
        setPageControls(null); showStatus('');
      }
    } else renderTabs();
  }
  function changePage(delta) {
    const tab = getActive();
    if (!tab || tab.type !== 'pdf' || !tab.doc) return;
    const next = Math.max(1, Math.min(tab.pages, tab.page + delta));
    if (next !== tab.page) { tab.page = next; renderActivePage(); }
  }
  function changeZoom(direction) {
    const tab = getActive();
    if (!tab || tab.type !== 'pdf' || !tab.doc) return;
    tab.zoom = Math.max(0.4, Math.min(2.6, tab.zoom * (direction > 0 ? 1.15 : 1 / 1.15)));
    renderActivePage();
  }
  function loadFromInput() {
    const url = getUrl(els.url?.value.trim());
    if (!url) { showStatus('Paste a complete http(s) PDF URL from eBalbharati.'); return; }
    if (isEbalHost(url) && isPdfUrl(url)) openPdf(url.href);
    else showStatus('This is not a direct eBalbharati PDF URL. Use the official library tab to find a textbook.');
  }
  function handleEbalUrl(urlValue, title) {
    const url = getUrl(urlValue);
    if (!url || !isEbalHost(url)) return false;
    if (isPdfUrl(url)) openPdf(url.href, title);
    else openLibrary(url.href);
    return true;
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('#btnEBooksDuplicate')) {
      event.preventDefault(); event.stopImmediatePropagation(); openLibrary(); return;
    }
    const select = target.closest('[data-ebook-select]');
    if (select) { event.preventDefault(); event.stopImmediatePropagation(); activateTab(select.dataset.ebookSelect); return; }
    const closeTabButton = target.closest('[data-ebook-close-tab]');
    if (closeTabButton) { event.preventDefault(); event.stopImmediatePropagation(); closeTab(closeTabButton.dataset.ebookCloseTab); return; }
    if (target.closest('#openxEbookBrowseLibrary, #openxEbookEmptyBrowse')) {
      event.preventDefault(); event.stopImmediatePropagation(); openLibrary(); return;
    }
    if (target.closest('#openxEbookLoad')) {
      event.preventDefault(); event.stopImmediatePropagation(); loadFromInput(); return;
    }
    if (target.closest('#openxEbookPrev')) {
      event.preventDefault(); event.stopImmediatePropagation(); changePage(-1); return;
    }
    if (target.closest('#openxEbookNext')) {
      event.preventDefault(); event.stopImmediatePropagation(); changePage(1); return;
    }
    if (target.closest('#openxEbookZoomIn')) {
      event.preventDefault(); event.stopImmediatePropagation(); changeZoom(1); return;
    }
    if (target.closest('#openxEbookZoomOut')) {
      event.preventDefault(); event.stopImmediatePropagation(); changeZoom(-1); return;
    }
    if (target.closest('#openxEbookClose')) {
      event.preventDefault(); event.stopImmediatePropagation(); hideViewer(); return;
    }
    const anchor = target.closest('a[href]');
    if (anchor) {
      const linkUrl = getUrl(anchor.href);
      if (linkUrl && isEbalHost(linkUrl)) {
        event.preventDefault(); event.stopImmediatePropagation();
        handleEbalUrl(linkUrl.href, anchor.getAttribute('aria-label') || anchor.title || anchor.textContent.trim());
      }
    }
  }, true);

  window.addEventListener('message', (event) => {
    if (!els.libraryFrame || event.source !== els.libraryFrame.contentWindow) return;
    const data = event.data || {};
    if (data.type !== 'OPENX_EBALBHARATI_PDF' || typeof data.url !== 'string') return;
    openPdf(data.url, typeof data.title === 'string' ? data.title : undefined);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target === els.url) {
      event.preventDefault(); event.stopImmediatePropagation(); loadFromInput();
    }
    if (event.key === 'Escape' && !viewer.classList.contains('hidden')) {
      event.preventDefault(); event.stopImmediatePropagation(); hideViewer();
    }
  }, true);

  // Catch eBalbharati links launched by the OpenX page's own scripts.
  // The external library iframe is sandboxed so it cannot spawn browser tabs.
  const nativeOpen = window.open.bind(window);
  window.open = function(url, target, features) {
    const parsed = getUrl(url);
    if (parsed && isEbalHost(parsed)) { handleEbalUrl(parsed.href); return null; }
    return nativeOpen(url, target, features);
  };

  window.openOpenXEbookLibrary = openLibrary;
  window.OpenXEbook = {
    open: openPdf,
    openLibrary,
    close: () => viewer.classList.add('hidden'),
    getTabs: () => state.tabs.map(tab => ({ title: tab.title, url: tab.url, page: tab.page, pages: tab.pages }))
  };
  window.addEventListener('openx:ebook-open', event => {
    const detail = event.detail || {};
    if (detail.url) openPdf(detail.url, detail.title);
  });

  // Drag the document window around the existing board; it is not a split view.
  if (els.drag) {
    els.drag.addEventListener('pointerdown', event => {
      if (event.target.closest('button, input, a')) return;
      const rect = viewer.getBoundingClientRect();
      viewer.style.zIndex = String(++state.zIndex);
      els.drag.setPointerCapture(event.pointerId);
      viewer.dataset.dragX = String(event.clientX - rect.left);
      viewer.dataset.dragY = String(event.clientY - rect.top);
      viewer.classList.add('is-dragging');
    });
    els.drag.addEventListener('pointermove', event => {
      if (!els.drag.hasPointerCapture(event.pointerId)) return;
      const x = Math.max(0, Math.min(window.innerWidth - viewer.offsetWidth, event.clientX - Number(viewer.dataset.dragX || 0)));
      const y = Math.max(0, Math.min(window.innerHeight - 72, event.clientY - Number(viewer.dataset.dragY || 0)));
      viewer.style.left = x + 'px'; viewer.style.top = y + 'px';
    });
    const endDrag = event => {
      if (els.drag.hasPointerCapture(event.pointerId)) els.drag.releasePointerCapture(event.pointerId);
      viewer.classList.remove('is-dragging');
    };
    els.drag.addEventListener('pointerup', endDrag);
    els.drag.addEventListener('pointercancel', endDrag);
  }
  if (window.ResizeObserver && els.stage) {
    let resizeTimer = 0;
    const observer = new ResizeObserver(() => {
      const tab = getActive();
      if (!tab || tab.type !== 'pdf' || !tab.doc || tab.fallback) return;
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(renderActivePage, 90);
    });
    observer.observe(els.stage);
  }
  window.addEventListener('resize', () => {
    const tab = getActive();
    if (tab && tab.type === 'pdf' && tab.doc && !tab.fallback) renderActivePage();
  }, { passive: true });
  [viewer, els.tabs, els.drag].filter(Boolean).forEach(element => {
    element.addEventListener('pointerdown', event => event.stopPropagation(), true);
  });
})();