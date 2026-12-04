const { Readable } = require('node:stream');
const PROXY_PATH = '/api/ebalbharati-proxy';
const allowedHost = hostname => hostname === 'ebalbharati.in' || hostname.endsWith('.ebalbharati.in');
function proxyUrl(target, origin) { return origin + PROXY_PATH + '?url=' + encodeURIComponent(target); }
function resolveTarget(raw, base) {
  try {
    const value = String(raw || '').trim();
    if (!value || /^(#|data:|javascript:|mailto:|tel:)/i.test(value)) return null;
    const url = new URL(value, base);
    if (!['http:', 'https:'].includes(url.protocol) || !allowedHost(url.hostname)) return null;
    return url;
  } catch (_) { return null; }
}
function rewriteUrl(raw, sourceUrl, origin) {
  const target = resolveTarget(raw, sourceUrl);
  return target ? proxyUrl(target.href, origin) : raw;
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
    'function resolve(v){try{var u=new URL(String(v||""),SOURCE_URL);if(u.origin===APP_ORIGIN&&u.pathname===PROXY_PATH){var raw=u.searchParams.get("url");if(raw)return new URL(raw)}return u}catch(e){return null}}' +
    'function proxy(u){return APP_ORIGIN+PROXY_PATH+"?url="+encodeURIComponent(u)}' +
    'function isProxy(v){try{var p=new URL(String(v||""),SOURCE_URL);return p.origin===APP_ORIGIN&&p.pathname===PROXY_PATH}catch(e){return false}}' +
    'function route(v){if(v===null||v===undefined||String(v).trim()===""||isProxy(v))return v;var u=resolve(v);return u&&isEbal(u.href)?proxy(u.href):v}' +
    'function isPdf(u){return !!u&&(/\\.pdf(?:$|[?#])/i.test(u.pathname+u.search)||/\\/pdfs?\\//i.test(u.pathname)||/pdfopen\\.aspx/i.test(u.pathname)||/download.?pdf|pdf.?download/i.test(u.href))}' +
    'function sendPdf(v,title){var u=resolve(v);if(!u||!isEbal(u.href)||!isPdf(u))return false;parent.postMessage({type:"OPENX_EBALBHARATI_PDF",url:u.href,title:title||document.title||"eBalbharati textbook"},"*");return true}' +
    'function patchProperty(proto,name){if(!proto)return;var d=Object.getOwnPropertyDescriptor(proto,name);if(!d||!d.set||!d.get||d.configurable===false)return;try{Object.defineProperty(proto,name,{configurable:true,enumerable:d.enumerable,get:function(){return d.get.call(this)},set:function(value){d.set.call(this,route(value))}})}catch(e){}}' +
    'var nativeSet=Element.prototype.setAttribute;Element.prototype.setAttribute=function(name,value){var n=String(name).toLowerCase();if(["src","href","action","poster","data"].indexOf(n)>=0)value=route(value);return nativeSet.call(this,name,value)};' +
    'patchProperty(HTMLImageElement.prototype,"src");' +
    'patchProperty(HTMLScriptElement.prototype,"src");' +
    'patchProperty(HTMLLinkElement.prototype,"href");' +
    'patchProperty(HTMLAnchorElement.prototype,"href");' +
    'patchProperty(HTMLIFrameElement.prototype,"src");' +
    'patchProperty(HTMLSourceElement.prototype,"src");' +
    'patchProperty(HTMLMediaElement.prototype,"src");' +
    'patchProperty(HTMLObjectElement.prototype,"data");' +
    'patchProperty(HTMLFormElement.prototype,"action");' +
    'window.open=function(v){var u=resolve(v);if(u&&isEbal(u.href)){if(sendPdf(u.href,document.title))return null;location.href=proxy(u.href);return null}return null};' +
    'document.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(!a)return;var u=resolve(a.href);if(!u||!isEbal(u.href))return;if(isPdf(u)){e.preventDefault();e.stopImmediatePropagation();sendPdf(u.href,a.getAttribute("aria-label")||a.title||a.textContent.trim());return}if(a.target==="_blank"){e.preventDefault();e.stopImmediatePropagation();location.href=proxy(u.href)}},true);' +
    'document.addEventListener("submit",function(e){var f=e.target;if(!f||!f.action)return;var u=resolve(f.action);if(u&&isEbal(u.href)){e.preventDefault();e.stopImmediatePropagation();if(f.method&&f.method.toLowerCase()==="get"){var params=new URLSearchParams(new FormData(f));u.search=params.toString();location.href=proxy(u.href)}else{f.action=proxy(u.href);f.target="_self";f.submit()}}},true);' +
    'var nativeFetch=window.fetch.bind(window);window.fetch=function(input,init){var raw=input instanceof Request?input.url:input;var u=resolve(raw);if(u&&isEbal(u.href)){var p=proxy(u.href);input=input instanceof Request?new Request(p,input):p}return nativeFetch(input,init)};' +
    'var xhrOpen=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(method,url){var u=resolve(url);if(u&&isEbal(u.href))url=proxy(u.href);return xhrOpen.apply(this,[method,url].concat(Array.prototype.slice.call(arguments,2)))};' +
    'var rewriteNode=function(node){if(!node||node.nodeType!==1)return;var names=["src","href","action","poster","data"];names.forEach(function(name){if(!node.hasAttribute(name))return;var value=node.getAttribute(name);if(!value||isProxy(value))return;var u=resolve(value);if(u&&isEbal(u.href))nativeSet.call(node,name,proxy(u.href))});if(node.querySelectorAll)node.querySelectorAll("[src],[href],[action],[poster],[data]").forEach(rewriteNode)};' +
    'var observer=new MutationObserver(function(mutations){mutations.forEach(function(m){if(m.type==="childList")m.addedNodes.forEach(rewriteNode);else if(m.type==="attributes")rewriteNode(m.target)});document.querySelectorAll("a[target=_blank]").forEach(function(a){a.target="_self"})});' +
    'if(document.documentElement)observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["src","href","action","poster","data","target"]});' +
    '})();</script>';
}
function rewriteHtml(html, sourceUrl, origin) {
  let out = html.replace(/<base\b[^>]*>/gi, '');
  out = out.replace(/\b(href|src|action|poster|data)\s*=\s*(["'])(.*?)\2/gi,
    (m, attr, q, value) => attr + '=' + q + rewriteUrl(value, sourceUrl, origin) + q);
  out = out.replace(/\btarget\s*=\s*(["'])_blank\1/gi, 'target="_self"');
  out = out.replace(/\s+rel\s*=\s*(["'])noopener(?:\s+noreferrer)?\1/gi, '');
  out = out.replace(/\bstyle\s*=\s*(["'])(.*?)\1/gi,
    (m, q, value) => 'style=' + q + rewriteCss(value, sourceUrl, origin) + q);
  out = out.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi,
    (m, attrs, css) => '<style' + attrs + '>' + rewriteCss(css, sourceUrl, origin) + '</style>');
  const bridge = bridgeScript(sourceUrl, origin);
  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, m => m + bridge);
  else out = bridge + out;
  return out;
}
function cookies(value) { return String(value || '').split(';').map(v => v.trim()).filter(Boolean); }
function upstreamCookies(value) {
  return cookies(value).filter(v => v.startsWith('OPENX_EBAL_')).map(v => v.slice(10)).join('; ');
}
function namespaceCookies(values) {
  return values.map(cookie => {
    const parts = cookie.split(';').map(v => v.trim()), first = parts.shift(), split = first.indexOf('=');
    if (split < 1) return null;
    const attrs = parts.filter(v => !/^domain=/i.test(v) && !/^path=/i.test(v));
    attrs.push('Path=/', 'SameSite=Lax');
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
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range, Accept, X-Requested-With');
  res.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range, Content-Type, Last-Modified');
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (!['GET','HEAD','POST'].includes(req.method)) { res.statusCode = 405; return res.end('Method not allowed'); }
  const requestUrl = new URL(req.url, origin);
  const target = resolveTarget(requestUrl.searchParams.get('url'), 'https://books.ebalbharati.in/ebook.aspx');
  if (!target) { res.statusCode = 400; return res.end('Invalid or unsupported eBalbharati URL'); }
  try {
    const headers = {
      'User-Agent':'Mozilla/5.0 (compatible; OpenXSmartboard/1.0)',
      'Accept':req.headers.accept || '*/*',
      'Accept-Language':req.headers['accept-language'] || 'en-US,en;q=0.9',
      'Referer':target.origin + '/', 'Origin':target.origin
    };
    if (req.headers.range) headers.Range = req.headers.range;
    if (req.headers['if-none-match']) headers['If-None-Match'] = req.headers['if-none-match'];
    if (req.headers['if-modified-since']) headers['If-Modified-Since'] = req.headers['if-modified-since'];
    const cookie = upstreamCookies(req.headers.cookie); if (cookie) headers.Cookie = cookie;
    if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];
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
    ['content-type','content-range','accept-ranges','last-modified','etag','cache-control'].forEach(name => {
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