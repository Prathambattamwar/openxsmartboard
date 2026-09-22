/* =========================================================
   OpenX Smartboard — ai-chat.js
   Groq-backed AI chatbot integration (server-side proxy).
   Depends on: state.js.
   ========================================================= */
import { S } from './state.js';

/**
 * Send a message to the OpenX AI backend and get a reply.
 * The backend at openx-ai-backend.onrender.com proxies Groq.
 */
export async function askOpenXAI(message) {
  const endpoint = 'https://openx-ai-backend.onrender.com/api/chat';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });

  let data = {};
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) {
    throw new Error(data.error || `AI request failed (${response.status})`);
  }
  if (!data.reply) throw new Error('Invalid AI response');
  return data.reply;
}

/* Expose on window for HTML-driven callers */
window.askOpenXAI = askOpenXAI;

/* ---------------------------------------------------------
   In-app OpenX AI panel
   --------------------------------------------------------- */
function openOpenXAI() {
  let modal = document.getElementById('openxAIModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'openxAIModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="openx-ai-backdrop"></div>
      <section class="openx-ai-panel">
        <header class="openx-ai-head">
          <div><strong>🧠 OpenX AI</strong><span>Ask anything about your lesson or board.</span></div>
          <button type="button" class="openx-ai-close" aria-label="Close">×</button>
        </header>
        <div class="openx-ai-messages" id="openxAIMessages">
          <div class="openx-ai-msg assistant">Hello! How can I help you?</div>
        </div>
        <form class="openx-ai-form" id="openxAIForm">
          <textarea id="openxAIInput" rows="2" placeholder="Ask OpenX AI…" autocomplete="off"></textarea>
          <button type="submit" id="openxAISend">Send</button>
        </form>
      </section>`;
    document.body.appendChild(modal);

    const messages = modal.querySelector('#openxAIMessages');
    const input = modal.querySelector('#openxAIInput');
    const form = modal.querySelector('#openxAIForm');
    const send = modal.querySelector('#openxAISend');

    const close = () => modal.classList.remove('show');
    modal.querySelector('.openx-ai-close').addEventListener('click', close);
    modal.querySelector('.openx-ai-backdrop').addEventListener('click', close);

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const message = input.value.trim();
      if (!message || send.disabled) return;
      const user = document.createElement('div');
      user.className = 'openx-ai-msg user';
      user.textContent = message;
      messages.appendChild(user);
      input.value = '';
      send.disabled = true;
      send.textContent = '…';

      const loading = document.createElement('div');
      loading.className = 'openx-ai-msg assistant';
      loading.textContent = 'Thinking…';
      messages.appendChild(loading);
      messages.scrollTop = messages.scrollHeight;

      try {
        const reply = await askOpenXAI(message);
        loading.textContent = reply;
      } catch (err) {
        loading.textContent = `AI error: ${err?.message || 'Request failed.'}`;
      } finally {
        send.disabled = false;
        send.textContent = 'Send';
        input.focus();
        messages.scrollTop = messages.scrollHeight;
      }
    });
  }

  modal.classList.add('show');
  setTimeout(() => document.getElementById('openxAIInput')?.focus(), 0);
}

/* Self-contained styles so the AI panel works even without extra CSS. */
if (!document.getElementById('openxAIStyles')) {
  const style = document.createElement('style');
  style.id = 'openxAIStyles';
  style.textContent = `
    #openxAIModal{position:fixed;inset:0;z-index:10000050;display:none}
    #openxAIModal.show{display:block}
    .openx-ai-backdrop{position:absolute;inset:0;background:rgba(2,6,23,.58);backdrop-filter:blur(4px)}
    .openx-ai-panel{position:absolute;right:28px;bottom:90px;width:min(440px,calc(100vw - 32px));height:min(600px,calc(100vh - 130px));display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(255,255,255,.18);border-radius:18px;background:linear-gradient(145deg,#0f172a,#1e293b);box-shadow:0 25px 70px rgba(0,0,0,.45);color:#f8fafc}
    .openx-ai-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:16px 18px;border-bottom:1px solid rgba(255,255,255,.1)}
    .openx-ai-head strong{display:block;font-size:18px}.openx-ai-head span{display:block;margin-top:4px;font-size:12px;opacity:.7}
    .openx-ai-close{border:0;background:transparent;color:inherit;font-size:28px;line-height:1;cursor:pointer}
    .openx-ai-messages{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
    .openx-ai-msg{max-width:88%;padding:10px 12px;border-radius:12px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
    .openx-ai-msg.assistant{align-self:flex-start;background:rgba(255,255,255,.08)}
    .openx-ai-msg.user{align-self:flex-end;background:#2563eb;color:#fff}
    .openx-ai-form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(255,255,255,.1)}
    .openx-ai-form textarea{flex:1;resize:none;border:1px solid rgba(255,255,255,.14);border-radius:12px;background:rgba(0,0,0,.2);color:#fff;padding:11px;outline:none}
    .openx-ai-form button{border:0;border-radius:12px;padding:0 16px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer}
    .openx-ai-form button:disabled{opacity:.6;cursor:wait}
  `;
  document.head.appendChild(style);
}

window.openOpenXAI = openOpenXAI;
