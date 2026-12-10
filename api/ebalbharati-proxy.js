const { Readable } = require('node:stream');
const PROXY_PATH = '/api/ebalbharati-proxy';
const allowedHost = hostname => { const host = String(hostname || '').toLowerCase().replace(/\.$/, ''); return host === 'ebalbharati.in' || host.endsWith('.ebalbharati.in'); };
function proxyUrl(target, origin, referer) {
  let out = origin + PROXY_PATH + '?url=' + encodeURIComponent(target);
  if (referer) out += '&referer=' + encodeURIComponent(referer);
  return out;
}
function resolveTarget(raw, base) {
  try {
    const value = String(raw || '').trim();
    if (!value || /^(#|data:|javascript:|mailto:|tel:)/i.test(value)) return null;
    const url = new URL(value, base);
    if (!['http:', 'https:'].includes(url.protocol) || !allowedHost(url.hostname) ||
        url.username || url.password || (url.port && !['80', '443'].includes(url.port))) return null;
    url.protocol = 'https:';
    url.port = '';
    return url;
  } catch (_) { return null; }
}
function rewriteUrl(raw, sourceUrl, origin) {
  const target = resolveTarget(raw, sourceUrl);
  return target ? proxyUrl(target.href, origin, sourceUrl) : raw;
}
function rewriteCss(css, sourceUrl, origin) {
  return css.replace(/url\(\s*(['"]?)(.*?)\1\s*\)/gi, (m, q, value) =>
    'url("' + rewriteUrl(value, sourceUrl, origin).replace(/"/g, '%22') + '")')
    .replace(/@import\s+(['"])(.*?)\1/gi, (m, q, value) =>
      '@import "' + rewriteUrl(value, sourceUrl, origin) + '"');
}
function bridgeScript(sourceUrl, origin) {
  const source = JSON.stringify(sourceUrl);
  const appOrigin = JSON.stringify(origin);
  return '<script>(function(){' +
    'var SOURCE_URL=' + source + ';var APP_ORIGIN=' + appOrigin + ';var PROXY_PATH=' + JSON.stringify(PROXY_PATH) + ';' +
    'function isEbal(u){try{var h=new URL(u,SOURCE_URL).hostname;return h==="ebalbharati.in"||h.endsWith(".ebalbharati.in")}catch(e){return false}}' +
    'function proxy(u){return APP_ORIGIN+PROXY_PATH+"?url="+encodeURIComponent(u)+"&referer="+encodeURIComponent(SOURCE_URL)}' +
    'function resolve(v){try{var u=new URL(String(v||""),SOURCE_URL);if(u.origin===APP_ORIGIN&&u.pathname===PROXY_PATH){var raw=u.searchParams.get("url");if(raw)return new URL(raw)}return u}catch(e){return null}}' +
    'function isPdf(u){return !!u&&(/\\.pdf(?:$|[?#])/i.test(u.pathname+u.search)||/\\/pdfs?\\//i.test(u.pathname)||/pdfopen\\.aspx/i.test(u.pathname)||/download.?pdf|pdf.?download/i.test(u.href))}' +
    'function sendPdf(v,title){var u=resolve(v);if(!u||!isEbal(u.href)||!isPdf(u))return false;parent.postMessage({type:"OPENX_EBALBHARATI_PDF",url:u.href,title:title||document.title||"eBalbharati textbook"},"*");return true}' +
    'var nativeOpen=window.open.bind(window);' +
    'window.open=function(v){var u=resolve(v);if(u&&isEbal(u.href)&&isPdf(u)){sendPdf(u.href,document.title);return null}return nativeOpen.apply(window,arguments)};' +
    'document.addEventListener("click",function(e){var t=e.target&&e.target.closest?e.target.closest("a[href],button,input,[onclick],[data-url],[data-href]"):null;if(!t)return;var raw=t.href||t.getAttribute("data-url")||t.getAttribute("data-href")||"";var u=resolve(raw);if(u&&isEbal(u.href)&&isPdf(u)){e.preventDefault();e.stopImmediatePropagation();sendPdf(u.href,t.getAttribute("aria-label")||t.title||t.textContent.trim());return}var code=t.getAttribute("onclick")||"";var m=code.match(/(?:https?:\\/\\/[^\\s\\x27\\x22]+|\\/[^\\s\\x27\\x22]+)\\.pdf(?:\\?[^\\s\\x27\\x22]*)?/i);if(m){var candidate=resolve(m[0]);if(candidate&&isEbal(candidate.href)&&isPdf(candidate)){e.preventDefault();e.stopImmediatePropagation();sendPdf(candidate.href,t.getAttribute("aria-label")||t.title||t.textContent.trim());}}},true);' +
    'document.addEventListener("submit",function(e){var f=e.target;if(!f||!f.action)return;var u=resolve(f.action);if(u&&isEbal(u.href)&&isPdf(u)){e.preventDefault();e.stopImmediatePropagation();sendPdf(u.href,f.getAttribute("aria-label")||f.title||document.title);return}if(u&&isEbal(u.href))f.action=proxy(u.href)},true);' +
    'var nativeFormSubmit=HTMLFormElement.prototype.submit;HTMLFormElement.prototype.submit=function(){var u=resolve(this.action||SOURCE_URL);if(u&&isEbal(u.href))this.action=proxy(u.href);return nativeFormSubmit.call(this)};' +
    'var nativeFetch=window.fetch.bind(window);window.fetch=function(input,init){var raw=input instanceof Request?input.url:input;var u=resolve(raw);if(u&&isEbal(u.href)){var p=proxy(u.href);input=input instanceof Request?new Request(p,input):p;init=Object.assign({},init||{},{credentials:"include"})}return nativeFetch(input,init)};' +
    'var xhrOpen=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(method,url){var u=resolve(url);if(u&&isEbal(u.href)){url=proxy(u.href);this.__openxEbalProxy=true}return xhrOpen.apply(this,[method,url].concat(Array.prototype.slice.call(arguments,2)))};' +
    'var xhrSend=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.send=function(){if(this.__openxEbalProxy)this.withCredentials=true;return xhrSend.apply(this,arguments)};' +
    '})();</script>';
}
function rewriteHtml(html, sourceUrl, origin) {
  // Keep the publisher's image, CSS and script assets on their own host.
  // Routing every src/href through a dynamic API handler breaks legacy
  // ASP.NET resource handlers used by the eBalbharati catalogue.
  let out = html.replace(/<base\b[^>]*>/gi, '');

  const baseHref = sourceUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const baseTag = '<base href="' + baseHref + '">';

  // Only navigational links use the proxy. Images, scripts, stylesheets,
  // CSS backgrounds and other static resources load from eBalbharati.
  out = out.replace(/<a\b([^>]*)>/gi, (tag, attrs) =>
    '<a' + attrs.replace(/\bhref\s*=\s*(["'])(.*?)\1/i, (m, q, value) =>
      'href=' + q + rewriteUrl(value, sourceUrl, origin) + q) + '>');

  // Keep standard form posts and button-specific actions inside the proxy.
  out = out.replace(/<(form|button|input)\b([^>]*)>/gi, (tag, name, attrs) => {
    const rewritten = attrs
      .replace(/\baction\s*=\s*(["'])(.*?)\1/i, (m, q, value) =>
        'action=' + q + rewriteUrl(value, sourceUrl, origin) + q)
      .replace(/\bformaction\s*=\s*(["'])(.*?)\1/i, (m, q, value) =>
        'formaction=' + q + rewriteUrl(value, sourceUrl, origin) + q);
    return '<' + name + rewritten + '>';
  });

  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, m => m + baseTag);
  else out = baseTag + out;

  const bridge = bridgeScript(sourceUrl, origin);
  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, m => m + bridge);
  else out = bridge + out;
  return out;
}
function cookies(value) { return String(value || '').split(';').map(v => v.trim()).filter(Boolean); }
function upstreamCookies(value) {
  const prefix = 'OPENX_EBAL_';
  return cookies(value)
    .filter(value => value.startsWith(prefix))
    .map(value => value.slice(prefix.length))
    .join('; ');
}
function namespaceCookies(values) {
  return values.map(cookie => {
    const parts = cookie.split(';').map(v => v.trim()), first = parts.shift(), split = first.indexOf('=');
    if (split < 1) return null;
    const attrs = parts.filter(v => !/^domain=/i.test(v) && !/^path=/i.test(v));
    attrs.push('Path=/', 'SameSite=None', 'Secure');
    return 'OPENX_EBAL_' + first.slice(0, split) + '=' + first.slice(split + 1) + '; ' + attrs.join('; ');
  }).filter(Boolean);
}
function bodyFor(req) {
  if (req.body == null) return undefined;
  if (Buffer.isBuffer(req.body) || typeof req.body === 'string') return req.body;
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/x-www-form-urlencoded')) return new URLSearchParams(req.body).toString();
  if (type.includes('application/json')) return JSON.stringify(req.body);
  return undefined;
}
async function fetchAllowed(url, method, headers, body) {
  let current = url, verb = method, payload = body;
  for (let n = 0; n < 6; n++) {
    const response = await fetch(current.href, { method:verb, headers, body:verb === 'GET' || verb === 'HEAD' ? undefined : payload, redirect:'manual' });
    if (![301,302,303,307,308].includes(response.status)) return { response, url:current };
    const location = response.headers.get('location');
    if (!location) return { response, url:current };
    const next = resolveTarget(location, current.href);
    if (!next) throw new Error('eBalbharati redirected to an unsupported host');
    if (response.status === 303 || ((response.status === 301 || response.status === 302) && verb === 'POST')) { verb = 'GET'; payload = undefined; }
    current = next;
  }
  throw new Error('Too many eBalbharati redirects');
}
module.exports = async function handler(req, res) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'openxsmartboard.vercel.app').split(',')[0].trim();
  const origin = 'https://' + host;
  const requestOrigin = String(req.headers.origin || '');
  const corsOrigin = requestOrigin || origin;
  res.setHeader('Access-Control-Allow-Origin', corsOrigin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range, Accept, X-Requested-With, X-MicrosoftAjax, Pragma, Cache-Control');
  res.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range, Content-Type, Last-Modified');
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (!['GET','HEAD','POST'].includes(req.method)) { res.statusCode = 405; return res.end('Method not allowed'); }
  const requestUrl = new URL(req.url, origin);
  const target = resolveTarget(requestUrl.searchParams.get('url'), 'https://ebooks.ebalbharati.in/ebook.aspx');
  if (!target) { res.statusCode = 400; return res.end('Invalid or unsupported eBalbharati URL'); }
  const referer = resolveTarget(requestUrl.searchParams.get('referer'), target.href) || new URL(target.origin + '/');
  try {
    const headers = {
      'User-Agent':'Mozilla/5.0 (compatible; OpenXSmartboard/1.0)',
      'Accept':req.headers.accept || '*/*',
      'Accept-Language':req.headers['accept-language'] || 'en-US,en;q=0.9',
      'Referer':referer.href, 'Origin':referer.origin
    };
    if (req.headers.range) headers.Range = req.headers.range;
    if (req.headers['if-none-match']) headers['If-None-Match'] = req.headers['if-none-match'];
    if (req.headers['if-modified-since']) headers['If-Modified-Since'] = req.headers['if-modified-since'];
    const cookie = upstreamCookies(req.headers.cookie); if (cookie) headers.Cookie = cookie;
    if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];
    // ASP.NET AJAX UpdatePanel requests require these headers to preserve
    // delta/partial-postback behaviour through the sandboxed iframe proxy.
    if (req.headers['x-microsoftajax']) headers['X-MicrosoftAjax'] = req.headers['x-microsoftajax'];
    if (req.headers['x-requested-with']) headers['X-Requested-With'] = req.headers['x-requested-with'];
    if (req.headers['pragma']) headers.Pragma = req.headers['pragma'];
    if (req.headers['cache-control']) headers['Cache-Control'] = req.headers['cache-control'];
    const result = await fetchAllowed(target, req.method, headers, bodyFor(req));
    const upstream = result.response, finalUrl = result.url;
    const setCookies = typeof upstream.headers.getSetCookie === 'function' ? upstream.headers.getSetCookie() :
      (upstream.headers.get('set-cookie') ? [upstream.headers.get('set-cookie')] : []);
    const mapped = namespaceCookies(setCookies); if (mapped.length) res.setHeader('Set-Cookie', mapped);
    const type = String(upstream.headers.get('content-type') || '').toLowerCase();
    if (type.includes('text/html') || type.includes('application/xhtml')) {
      const html = await upstream.text();
      res.statusCode = upstream.status; res.setHeader('Content-Type','text/html; charset=utf-8');
      res.setHeader('Cache-Control','no-store'); return res.end(rewriteHtml(html, finalUrl.href, origin));
    }
    if (type.includes('text/css')) {
      const css = await upstream.text(); res.statusCode = upstream.status;
      res.setHeader('Content-Type','text/css; charset=utf-8'); return res.end(rewriteCss(css, finalUrl.href, origin));
    }
    ['content-type','content-length','content-range','accept-ranges','last-modified','etag','cache-control'].forEach(name => {
      const value = upstream.headers.get(name); if (value) res.setHeader(name,value);
    });
    if (type.includes('application/pdf')) {
      res.setHeader('Content-Disposition','inline; filename="ebalbharati-book.pdf"');
      res.setHeader('Cache-Control','private, max-age=300');
    }
    res.statusCode = upstream.status;
    if (req.method === 'HEAD' || !upstream.body) return res.end();
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    console.error('OpenX eBalbharati proxy failed:',error);
    res.statusCode = 502; res.setHeader('Content-Type','text/plain; charset=utf-8');
    res.end('Unable to retrieve the eBalbharati resource. Please retry.');
  }
};