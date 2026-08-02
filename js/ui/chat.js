// js/ui/chat.js
// -----------------------------------------------------------------------
// Chat widget UI only — wires buttons/input to getBotReply() (js/ai/bot.js).
// If getBotReply() is later swapped for a real API call, this file barely
// needs to change.
// -----------------------------------------------------------------------

const chatWindow = document.getElementById('chat-window');
const chatHint = document.getElementById('chat-hint');
const chatBody = document.getElementById('chat-body');

function openChat() {
  chatWindow.classList.add('open');
  chatHint.style.display = 'none';
  document.getElementById('chat-input').focus();
}

function closeChat() {
  chatWindow.classList.remove('open');
}

function addMsg(text, who) {
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.innerHTML = text;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function quickReply(text) {
  document.getElementById('chat-input').value = text;
  sendChat();
}

function sendChat() {
  const input = document.getElementById('chat-input');
  const q = input.value.trim();
  if (!q) return;
  addMsg(q, 'user');
  input.value = '';
  setTimeout(() => {
    const reply = getBotReply(q);
    addMsg(reply, 'bot');
    // Fire-and-forget: log this exchange so it can be reviewed later
    // (e.g. to see what people commonly ask the bot).
    logChatMessage(q, reply);
  }, 400);
}

document.getElementById('chat-input').addEventListener('keypress', e => {
  if (e.key === 'Enter') sendChat();
});

setTimeout(() => { if (!chatWindow.classList.contains('open')) chatHint.style.display = 'block'; }, 1000);
setTimeout(() => { chatHint.style.display = 'none'; }, 9000);
