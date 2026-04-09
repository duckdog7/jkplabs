// JKP LABS — Chat Widget

(function () {
  // ─── INJECT HTML ──────────────────────────────────
  const html = `
    <button class="chat-trigger" id="chatTrigger" aria-label="Open chat">
      <span class="chat-trigger-icon open">💬</span>
      <span class="chat-trigger-icon close">✕</span>
    </button>
    <div class="chat-panel" id="chatPanel" role="dialog" aria-label="JKP Labs Assistant">
      <div class="chat-header">
        <div class="chat-avatar">⬡</div>
        <div class="chat-header-info">
          <div class="chat-header-name">JKP Labs Assistant</div>
          <div class="chat-header-status">Online</div>
        </div>
      </div>
      <div class="chat-messages" id="chatMessages">
        <div class="chat-msg assistant">
          <div class="chat-bubble">
            Hello. I can answer questions about JKP Labs' services, approach, and engagement model. What would you like to know?
          </div>
        </div>
      </div>
      <div class="chat-input-area">
        <textarea
          class="chat-input"
          id="chatInput"
          placeholder="Ask about our services..."
          rows="1"
          maxlength="400"
        ></textarea>
        <button class="chat-send" id="chatSend" aria-label="Send">→</button>
      </div>
      <div class="chat-disclaimer">JKPLABS ASSISTANT · RESPONSES ARE AI-GENERATED</div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);

  // ─── REFS ─────────────────────────────────────────
  const trigger  = document.getElementById('chatTrigger');
  const panel    = document.getElementById('chatPanel');
  const messages = document.getElementById('chatMessages');
  const input    = document.getElementById('chatInput');
  const sendBtn  = document.getElementById('chatSend');

  let isOpen = false;
  let isWaiting = false;

  // ─── TOGGLE ───────────────────────────────────────
  trigger.addEventListener('click', () => {
    isOpen = !isOpen;
    trigger.classList.toggle('open', isOpen);
    panel.classList.toggle('open', isOpen);
    if (isOpen) setTimeout(() => input.focus(), 280);
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (isOpen && !panel.contains(e.target) && !trigger.contains(e.target)) {
      isOpen = false;
      trigger.classList.remove('open');
      panel.classList.remove('open');
    }
  });

  // ─── AUTO-RESIZE TEXTAREA ─────────────────────────
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';
  });

  // ─── SEND ON ENTER (shift+enter = newline) ────────
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });
  sendBtn.addEventListener('click', send);

  // ─── HELPERS ──────────────────────────────────────
  function scrollBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function appendMsg(role, text) {
    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    div.innerHTML = `<div class="chat-bubble">${escapeHtml(text)}</div>`;
    messages.appendChild(div);
    scrollBottom();
    return div;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'chat-msg assistant';
    div.id = 'chatTyping';
    div.innerHTML = `<div class="chat-typing"><span></span><span></span><span></span></div>`;
    messages.appendChild(div);
    scrollBottom();
  }

  function removeTyping() {
    const t = document.getElementById('chatTyping');
    if (t) t.remove();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  }

  function setWaiting(val) {
    isWaiting = val;
    sendBtn.disabled = val;
    input.disabled = val;
  }

  // ─── SEND ─────────────────────────────────────────
  async function send() {
    const text = input.value.trim();
    if (!text || isWaiting) return;

    input.value = '';
    input.style.height = 'auto';
    appendMsg('user', text);
    setWaiting(true);
    showTyping();

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      removeTyping();

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        appendMsg('assistant', err.reply || 'Something went wrong. Please try again.');
      } else {
        const data = await res.json();
        appendMsg('assistant', data.reply || 'No response received.');
      }
    } catch (e) {
      removeTyping();
      appendMsg('assistant', 'Unable to reach the assistant right now. Please try again shortly.');
    } finally {
      setWaiting(false);
      input.focus();
    }
  }
})();
