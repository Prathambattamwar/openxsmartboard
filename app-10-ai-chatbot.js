// OPENX SPLIT PART: app-10-ai-chatbot.js
// Updated from Pasted text(20261003-132605).txt.

// ==========================================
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

