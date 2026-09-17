// OPENX AI CHATBOT - GROQ INTEGRATION
// ==========================================
async function askOpenXAI(message) {
  // Pointing to your local Groq Express server
 const endpoint = 'https://openx-ai-backend.onrender.com/api/chat';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  // ...

  let data = {};
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) {
    throw new Error(data.error || `AI request failed (${response.status})`);
  }
  if (!data.reply) throw new Error('Invalid AI response');
  return data.reply;
}

// =========================================================
// OPENX AI FLOATING CHAT — FINAL
// =========================================================
(() => {
 const POS='openx-ai-launcher-pos'; let launcher=null, chat=null, z=10000160;
 const front=e=>e&&(e.style.zIndex=++z);
 function style(){
  if(document.getElementById('openx-ai-style'))return;
  const s=document.createElement('style');s.id='openx-ai-style';s.textContent=`
.openx-ai-launcher{position:fixed;right:28px;bottom:95px;width:58px;height:58px;padding:0;border:0;border-radius:50%;overflow:hidden;background:#070b18;cursor:pointer;box-shadow:0 10px 28px rgba(77,66,255,.42);z-index:10000160;touch-action:none;transition:transform .18s ease,box-shadow .18s ease}.openx-ai-launcher:hover{transform:scale(1.06);box-shadow:0 14px 34px rgba(77,66,255,.58)}.openx-ai-launcher img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;pointer-events:none}
.openx-ai-window{position:fixed;right:32px;bottom:80px;width:380px;height:520px;min-width:300px;min-height:330px;resize:both;overflow:hidden;display:flex;flex-direction:column;background:var(--panel-bg,#10131d);color:var(--text,#fff);border:1px solid rgba(148,163,184,.28);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.35);z-index:10000170}
.openx-ai-header{height:54px;flex:0 0 54px;padding:0 10px 0 16px;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#5d35ff,#7c3aed);color:#fff;cursor:move;touch-action:none;user-select:none}.openx-ai-title{font-weight:800;display:flex;gap:9px}.openx-ai-controls{display:flex;gap:6px}.openx-ai-controls button{width:30px;height:30px;border:0;border-radius:8px;background:rgba(255,255,255,.16);color:#fff;font-size:17px;cursor:pointer}
.openx-ai-body{flex:1;min-height:0;display:flex;flex-direction:column}.openx-ai-messages{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}.openx-ai-msg{max-width:84%;padding:10px 13px;border-radius:14px;line-height:1.42;font-size:14px;white-space:pre-wrap;word-break:break-word}.openx-ai-msg.bot{align-self:flex-start;background:rgba(148,163,184,.14)}.openx-ai-msg.user{align-self:flex-end;background:#5d35ff;color:#fff}
.openx-ai-inputrow{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(148,163,184,.18)}.openx-ai-input{flex:1;min-width:0;padding:11px 12px;border:1px solid rgba(148,163,184,.28);border-radius:11px;background:rgba(148,163,184,.08);color:inherit;outline:none}.openx-ai-send{border:0;border-radius:11px;padding:0 16px;background:#5d35ff;color:#fff;font-weight:800;cursor:pointer}.openx-ai-window.minimized{height:54px!important;min-height:54px;resize:none}.openx-ai-window.minimized .openx-ai-body{display:none}`;
  document.head.appendChild(s);
 }
  function drag(el, handle, click){
    let active = false, moved = false;
    let startX = 0, startY = 0, baseLeft = 0, baseTop = 0;
    const threshold = 6;
    handle.style.pointerEvents = 'auto';

    handle.addEventListener('pointerdown', (e) => {
      if (el !== launcher && e.target.closest('button, input, textarea, select, a')) return;
      if (e.button !== undefined && e.button !== 0) return;
      const r = el.getBoundingClientRect();
      active = true; moved = false;
      startX = e.clientX; startY = e.clientY;
      baseLeft = r.left; baseTop = r.top;
      front(el);
      try { handle.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault(); e.stopPropagation();
    }, {passive:false});

    handle.addEventListener('pointermove', (e) => {
      if (!active) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) moved = true;
      if (!moved) return;
      const maxLeft = Math.max(0, window.innerWidth - el.offsetWidth);
      const maxTop = Math.max(0, window.innerHeight - el.offsetHeight);
      el.style.left = Math.min(maxLeft, Math.max(0, baseLeft + dx)) + 'px';
      el.style.top = Math.min(maxTop, Math.max(0, baseTop + dy)) + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
      e.preventDefault();
    }, {passive:false});

    const finish = (e) => {
      if (!active) return;
      active = false;
      try { if (e) handle.releasePointerCapture(e.pointerId); } catch (_) {}
      if (el === launcher) localStorage.setItem(POS, JSON.stringify({left:el.style.left, top:el.style.top}));
      if (!moved && click) click();
      moved = false;
    };
    handle.addEventListener('pointerup', finish);
    handle.addEventListener('pointercancel', () => { active = false; moved = false; });
  }
  function msg(box,role,text){const d=document.createElement('div');d.className='openx-ai-msg '+role;d.textContent=text;box.appendChild(d);box.scrollTop=box.scrollHeight;return d}
 function open(){
  if(chat){chat.classList.remove('minimized');chat.style.display='flex';front(chat);chat.querySelector('.openx-ai-input')?.focus();return}
  chat=document.createElement('section');chat.className='openx-ai-window';chat.innerHTML=`<div class="openx-ai-header"><div class="openx-ai-title">✦ <span>Ai Junta</span></div><div class="openx-ai-controls"><button data-a="min">−</button><button data-a="close">×</button></div></div><div class="openx-ai-body"><div class="openx-ai-messages"></div><form class="openx-ai-inputrow"><input class="openx-ai-input" autocomplete="off" placeholder="Ask Ai Junta anything..."><button class="openx-ai-send">Send</button></form></div>`;document.body.appendChild(chat);front(chat);
  const header=chat.querySelector('.openx-ai-header'),box=chat.querySelector('.openx-ai-messages'),form=chat.querySelector('form'),input=chat.querySelector('input'),send=chat.querySelector('button.openx-ai-send');drag(chat,chat);msg(box,'bot',"Hi! I'm Ai Junta. How can I help you today?");
  chat.querySelector('[data-a="min"]').onclick=()=>chat.classList.toggle('minimized');chat.querySelector('[data-a="close"]').onclick=()=>{chat.remove();chat=null};
  form.onsubmit=async e=>{e.preventDefault();const q=input.value.trim();if(!q)return;msg(box,'user',q);input.value='';input.disabled=true;send.disabled=true;const wait=msg(box,'bot','Thinking…');try{wait.textContent=await askOpenXAI(q)||'Sorry, I could not generate a response.'}catch(err){console.error(err);wait.textContent="Sorry, I couldn't connect to Ai Junta."}finally{input.disabled=false;send.disabled=false;input.focus();box.scrollTop=box.scrollHeight}};
  input.focus();
 }
 function make(){if(launcher)return;launcher=document.createElement('button');launcher.className='openx-ai-launcher';launcher.innerHTML=`<img src="./ai-junta.png" alt="Ai Junta">`;launcher.title='Open Ai Junta';launcher.setAttribute('aria-label','Open Ai Junta');try{const p=JSON.parse(localStorage.getItem(POS)||'null');if(p?.left){launcher.style.left=p.left;launcher.style.top=p.top;launcher.style.right='auto';launcher.style.bottom='auto'}}catch{}document.body.appendChild(launcher);drag(launcher,launcher,open)}
 function init(){style();make();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();



(() => {
  const originalAsk = window.askOpenXAI;
  if (typeof originalAsk !== 'function') return;
  const cache = new Map();
  const inFlight = new Map();
  const CACHE_TTL = 5 * 60 * 1000;
  const MIN_INTERVAL = 1200;
  let lastRequestAt = 0;
  const normalize = value => String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();

  window.askOpenXAI = async function guardedAskOpenXAI(message) {
    const key = normalize(message);
    if (!key) throw new Error('Empty AI message');
    if (key.length > 4000) throw new Error('Message is too long.');
    const cached = cache.get(key);
    if (cached && Date.now() - cached.at < CACHE_TTL) return cached.reply;
    if (inFlight.has(key)) return inFlight.get(key);

    const wait = Math.max(0, MIN_INTERVAL - (Date.now() - lastRequestAt));
    const task = new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          lastRequestAt = Date.now();
          const reply = await originalAsk(message);
          cache.set(key, { at: Date.now(), reply });
          resolve(reply);
        } catch (error) { reject(error); }
        finally { inFlight.delete(key); }
      }, wait);
    });
    inFlight.set(key, task);
    return task;
  };
})();
