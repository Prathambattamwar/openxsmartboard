const PROXY_PATH = "/api/ebalbharati-proxy";
function allowed(host){const value=String(host||"").toLowerCase().replace(/\.$/,"");return value==="ebalbharati.in"||value.endsWith(".ebalbharati.in")}
function safe(value,base){try{const url=new URL(String(value||"").trim(),base);if(!["https:","http:"].includes(url.protocol)||!allowed(url.hostname)||url.username||url.password||(url.port&&!["80","443"].includes(url.port)))return null;url.protocol="https:";url.port="";return url}catch(_){return null}}
function bridge(source,origin){
  const rows=[
    "(function(){'use strict';",
    "var SOURCE="+JSON.stringify(source)+",APP="+JSON.stringify(origin)+",PROXY="+JSON.stringify(PROXY_PATH)+";",
    "function allowed(h){return h==='ebalbharati.in'||h.endsWith('.ebalbharati.in')}",
    "function resolve(v){try{var u=new URL(String(v||''),document.baseURI||SOURCE);if(u.origin===APP&&u.pathname===PROXY){var raw=u.searchParams.get('url');if(raw)u=new URL(raw)}if(allowed(u.hostname)&&u.protocol==='http:'){u.protocol='https:';u.port=''}return u}catch(e){return null}}",
    "function isPdf(u){if(!u)return false;var p=(u.pathname+u.search).toLowerCase();return /\\.pdf(?:$|[?#])/.test(p)||/\\/pdfs?\\//.test(p)||/pdfopen\\.aspx/.test(p)}",
    "function send(u,t){if(!u||!allowed(u.hostname)||!isPdf(u))return false;if(u.protocol==='http:'){u.protocol='https:';u.port=''}parent.postMessage({type:'OPENX_EBALBHARATI_PDF',url:u.href,title:String(t||document.title||'').trim()},'*');return true}",
    "function proxy(u){return APP+PROXY+'?url='+encodeURIComponent(u.href)+'&referer='+encodeURIComponent(SOURCE)}",
    "var oldOpen=window.open.bind(window);window.open=function(v){var u=resolve(v);if(u&&allowed(u.hostname)&&isPdf(u)){send(u,document.title);return null}return oldOpen.apply(window,arguments)};",
    "document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href],area[href]'):null;if(!a)return;var u=resolve(a.href||a.getAttribute('href'));if(u&&allowed(u.hostname)&&isPdf(u)){e.preventDefault();e.stopImmediatePropagation();send(u,a.title||a.getAttribute('aria-label')||a.textContent)}},true);",
    "var oldFetch=window.fetch.bind(window);window.fetch=function(input,init){var raw=input instanceof Request?input.url:input,u=resolve(raw);if(u&&allowed(u.hostname)){var p=proxy(u);input=input instanceof Request?new Request(p,input):p;init=Object.assign({},init||{},{credentials:'include'})}return oldFetch(input,init)};",
    "var oldXhr=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,v){var u=resolve(v);if(u&&allowed(u.hostname)){v=proxy(u);this.__openxEbalProxy=true}return oldXhr.apply(this,[m,v].concat(Array.prototype.slice.call(arguments,2)))};",
    "var oldXhrSend=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.send=function(){if(this.__openxEbalProxy)this.withCredentials=true;return oldXhrSend.apply(this,arguments)};",
    "})();"
  ];
  return "<script>"+rows.join("")+"</script>";
}
module.exports=async function(req,res){
  if(req.method!=="GET"&&req.method!=="HEAD"){res.statusCode=405;res.setHeader("Allow","GET, HEAD");return res.end("Method not allowed")}
  const host=String(req.headers["x-forwarded-host"]||req.headers.host||"openxsmartboard.vercel.app").split(",")[0].trim();
  const proto=String(req.headers["x-forwarded-proto"]||"https").split(",")[0].trim(),origin=proto+"://"+host;
  const requestUrl=new URL(req.url,origin),target=safe(requestUrl.searchParams.get("url")||"https://books.ebalbharati.in/ebook.aspx","https://books.ebalbharati.in/ebook.aspx");
  if(!target){res.statusCode=400;return res.end("Invalid eBalbharati URL")}
  try{
    const upstream=await fetch(target.href,{method:req.method,redirect:"follow",headers:{
      "User-Agent":"Mozilla/5.0 (compatible; OpenXSmartboard/1.0)",
      "Accept":"text/html,application/xhtml+xml,*/*;q=0.8",
      "Accept-Language":req.headers["accept-language"]||"en-IN,en;q=0.9",
      "Referer":target.origin+"/"
    }});
    const final=safe(upstream.url||target.href,target.href);
    if(!final){res.statusCode=502;return res.end("Unsupported eBalbharati redirect")}
    if(!upstream.ok){res.statusCode=upstream.status;res.setHeader("Content-Type",upstream.headers.get("content-type")||"text/plain");return res.end(await upstream.text())}
    const type=String(upstream.headers.get("content-type")||"").toLowerCase();
    if(!type.includes("text/html")&&!type.includes("application/xhtml")){res.statusCode=502;return res.end("eBalbharati did not return an HTML catalogue")}
    let html=await upstream.text();
    const base='<base href="'+final.href.replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'">';
    if(/<base\b[^>]*>/i.test(html))html=html.replace(/<base\b[^>]*>/i,base);
    else if(/<head\b[^>]*>/i.test(html))html=html.replace(/<head\b[^>]*>/i,m=>m+base);
    else html=base+html;
    const injected=bridge(final.href,origin);
    if(/<head\b[^>]*>/i.test(html))html=html.replace(/<head\b[^>]*>/i,m=>m+injected);else html=injected+html;
    res.statusCode=200;res.setHeader("Content-Type","text/html; charset=utf-8");res.setHeader("Cache-Control","no-store, max-age=0");
    return req.method==="HEAD"?res.end():res.end(html);
  }catch(e){console.error("eBalbharati bridge error",e);res.statusCode=502;res.setHeader("Content-Type","text/plain; charset=utf-8");return res.end("Unable to load eBalbharati catalogue")}
};