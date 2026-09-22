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