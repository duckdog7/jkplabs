// JKP LABS — Main JS

// ─── CURSOR ───────────────────────────────────────
const dot = document.createElement('div');
const ring = document.createElement('div');
dot.className = 'cursor-dot';
ring.className = 'cursor-ring';
document.body.appendChild(dot);
document.body.appendChild(ring);

let mx = 0, my = 0;
let rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  dot.style.left = mx + 'px';
  dot.style.top = my + 'px';
});

document.querySelectorAll('a, button, .service-card, .bento-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    ring.style.width = '56px';
    ring.style.height = '56px';
    ring.style.borderColor = 'rgba(0,240,255,0.8)';
  });
  el.addEventListener('mouseleave', () => {
    ring.style.width = '32px';
    ring.style.height = '32px';
    ring.style.borderColor = 'rgba(0,240,255,0.5)';
  });
});

function lerpCursor() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  requestAnimationFrame(lerpCursor);
}
lerpCursor();

// ─── PARTICLE CANVAS ──────────────────────────────
const canvas = document.getElementById('bg-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], lines = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const NUM_PARTICLES = 80;
  const COLORS = ['rgba(0,240,255,', 'rgba(123,47,255,', 'rgba(0,255,136,'];

  for (let i = 0; i < NUM_PARTICLES; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.3,
      col: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.6 + 0.1
    });
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);
    // Connect nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 140) {
          const alpha = (1 - dist / 140) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,240,255,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    // Draw particles
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col + p.alpha + ')';
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    });
    requestAnimationFrame(drawFrame);
  }
  drawFrame();
}

// ─── NAV SCROLL ───────────────────────────────────
const nav = document.querySelector('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });
}

// ─── ACTIVE NAV LINK ──────────────────────────────
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(a => {
  const href = a.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    a.classList.add('active');
  }
});

// ─── SCROLL REVEAL ────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 80);
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ─── COUNTER ANIMATION ────────────────────────────
function animateCount(el, target, suffix = '') {
  let start = 0;
  const duration = 1800;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const el = e.target;
      const target = parseInt(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      animateCount(el, target, suffix);
      statsObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-value[data-target]').forEach(el => statsObserver.observe(el));

// ─── TERMINAL TYPEWRITER ──────────────────────────
function typewriter(el, lines, speed = 28) {
  let li = 0, ci = 0;
  el.innerHTML = '';
  function type() {
    if (li >= lines.length) return;
    const line = lines[li];
    if (ci < line.text.length) {
      const span = el.querySelector('[data-line="' + li + '"]') || (() => {
        const s = document.createElement('div');
        s.dataset.line = li;
        s.className = line.cls || '';
        el.appendChild(s);
        return s;
      })();
      span.textContent += line.text[ci++];
      setTimeout(type, line.text[ci-1] === '\n' ? 120 : speed + Math.random() * 20);
    } else {
      li++; ci = 0;
      setTimeout(type, 200);
    }
  }
  type();
}

const termBody = document.querySelector('.terminal-body[data-type]');
if (termBody) {
  const lines = [
    { text: '$ jkp init --client=enterprise', cls: 't-cyan' },
    { text: 'Initializing JKP Labs framework...', cls: '' },
    { text: '✓ Quantum workflow layer loaded', cls: 't-green' },
    { text: '✓ Neural interface calibrated', cls: 't-green' },
    { text: '✓ Intelligence matrix online', cls: 't-green' },
    { text: '$ deploying solution stack...', cls: 't-cyan' },
    { text: 'STATUS: OPERATIONAL', cls: 't-green' },
  ];
  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      typewriter(termBody, lines);
      obs.unobserve(termBody);
    }
  }, { threshold: 0.5 });
  obs.observe(termBody);
}

// ─── FORM SUBMIT ──────────────────────────────────
const contactForm = document.querySelector('.contact-form form');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'TRANSMISSION SENT';
    btn.style.background = 'linear-gradient(135deg, var(--green), #00aa55)';
    setTimeout(() => {
      btn.textContent = 'INITIATE CONTACT';
      btn.style.background = '';
    }, 3000);
  });
}
