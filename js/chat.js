// JKP LABS — Chat Widget

(function () {
  // ─── INJECT HTML ──────────────────────────────────
  const html = `
    <!-- Floating trigger button -->
    <button class="chat-fab" id="chatTrigger" aria-label="Chat with JKP Labs">
      <svg class="chat-fab-icon chat-fab-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <svg class="chat-fab-icon chat-fab-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
      <span class="chat-fab-label">Chat with us</span>
      <span class="chat-fab-ping"></span>
    </button>

    <!-- Chat window -->
    <div class="chat-window" id="chatWindow" role="dialog" aria-label="JKP Labs Chat">

      <!-- Header -->
      <div class="chat-win-header">
        <div class="chat-win-header-left">
          <div class="chat-win-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div class="chat-win-name">JKP Labs</div>
            <div class="chat-win-status">
              <span class="chat-win-dot"></span>
              AI Consultant · Online
            </div>
          </div>
        </div>
        <button class="chat-win-close" id="chatClose" aria-label="Close chat">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- Subheader context strip -->
      <div class="chat-win-context">
        Ask about our services, process, or how we can help your team.
      </div>

      <!-- Messages -->
      <div class="chat-win-messages" id="chatMessages">
        <div class="chat-msg-row assistant">
          <div class="chat-msg-avatar">⬡</div>
          <div class="chat-msg-bubble">
            Hello — I'm the JKP Labs assistant. I can answer questions about our consulting services, engagement model, and how we work. What would you like to know?
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="chat-win-input-area">
        <textarea
          class="chat-win-input"
          id="chatInput"
          placeholder="Type your message…"
          rows="1"
          maxlength="400"
        ></textarea>
        <button class="chat-win-send" id="chatSend" aria-label="Send message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>

      <div class="chat-win-footer">
        Powered by JKP Labs AI · Restricted to consulting topics
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', html);

  // ─── REFS ─────────────────────────────────────────
  const fab      = document.getElementById('chatTrigger');
  const win      = document.getElementById('chatWindow');
  const closeBtn = document.getElementById('chatClose');
  const messages = document.getElementById('chatMessages');
  const input    = document.getElementById('chatInput');
  const sendBtn  = document.getElementById('chatSend');

  let isOpen    = false;
  let isWaiting = false;

  // ─── TOGGLE OPEN/CLOSE ────────────────────────────
  function openChat() {
    isOpen = true;
    fab.classList.add('open');
    win.classList.add('open');
    setTimeout(() => input.focus(), 320);
  }
  function closeChat() {
    isOpen = false;
    fab.classList.remove('open');
    win.classList.remove('open');
  }

  fab.addEventListener('click', () => isOpen ? closeChat() : openChat());
  closeBtn.addEventListener('click', closeChat);

  document.addEventListener('click', e => {
    if (isOpen && !win.contains(e.target) && !fab.contains(e.target)) closeChat();
  });

  // ─── AUTO-RESIZE INPUT ────────────────────────────
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
  sendBtn.addEventListener('click', send);

  // ─── HELPERS ──────────────────────────────────────
  function scrollBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function appendMsg(role, text) {
    const row = document.createElement('div');
    row.className = `chat-msg-row ${role}`;
    if (role === 'assistant') {
      row.innerHTML = `<div class="chat-msg-avatar">⬡</div><div class="chat-msg-bubble">${escapeHtml(text)}</div>`;
    } else {
      row.innerHTML = `<div class="chat-msg-bubble">${escapeHtml(text)}</div>`;
    }
    messages.appendChild(row);
    scrollBottom();
  }

  function showTyping() {
    const row = document.createElement('div');
    row.className = 'chat-msg-row assistant';
    row.id = 'chatTyping';
    row.innerHTML = `
      <div class="chat-msg-avatar">⬡</div>
      <div class="chat-msg-bubble chat-typing-bubble">
        <span></span><span></span><span></span>
      </div>`;
    messages.appendChild(row);
    scrollBottom();
  }

  function removeTyping() {
    document.getElementById('chatTyping')?.remove();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  }

  function setWaiting(v) {
    isWaiting = v;
    sendBtn.disabled = v;
    input.disabled = v;
    sendBtn.style.opacity = v ? '0.4' : '';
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
      const data = await res.json();
      appendMsg('assistant', data.reply || 'No response received.');
    } catch {
      removeTyping();
      appendMsg('assistant', 'Unable to reach the assistant right now. Please try again shortly.');
    } finally {
      setWaiting(false);
      input.focus();
    }
  }
})();
