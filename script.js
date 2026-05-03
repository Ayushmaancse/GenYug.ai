/* ===================================================
   GENYUG AI — System Scripts (Editorial Edition)
   =================================================== */

/* --- Initialize Icons --- */
lucide.createIcons();

/* --- Cursor Glow --- */
const cursorGlow = document.getElementById('cursorGlow');
let tX = 0, tY = 0, cX = 0, cY = 0;
document.addEventListener('mousemove', (e) => { tX = e.clientX; tY = e.clientY; });
const lerpCursor = () => {
  cX += (tX - cX) * 0.1;
  cY += (tY - cY) * 0.1;
  cursorGlow.style.left = cX + 'px';
  cursorGlow.style.top = cY + 'px';
  requestAnimationFrame(lerpCursor);
};
lerpCursor();

/* --- Magnetic Buttons --- */
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
    btn.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'translate(0px, 0px)';
  });
});

/* --- Active Navigation Sync --- */
const mainScroll = document.getElementById('mainScroll');
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-item');

if (mainScroll) {
  mainScroll.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      // Using mainScroll's scrollTop instead of window
      if (mainScroll.scrollTop >= (top - 200)) {
        current = sec.getAttribute('id');
      }
    });
    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href') === `#${current}`) {
        item.classList.add('active');
      }
    });
  }, { passive: true });
}

/* --- Particle Canvas --- */
const canvas = document.getElementById('particleCanvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let particles = [];
  const colors = ['99,102,241', '20,184,166', '245,158,11'];
  let w, h;

  // Bounds tied to the hero box
  const heroBox = document.querySelector('.hero-box');
  let mX = -999, mY = -999;

  function resize() {
    if (!heroBox) return;
    w = canvas.width = heroBox.offsetWidth;
    h = canvas.height = heroBox.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  heroBox.addEventListener('mousemove', (e) => {
    const r = heroBox.getBoundingClientRect();
    mX = e.clientX - r.left; mY = e.clientY - r.top;
  });
  heroBox.addEventListener('mouseleave', () => { mX = -999; mY = -999; });

  class P {
    constructor() {
      this.x = Math.random() * w; this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.5; this.vy = (Math.random() - 0.5) * 0.5;
      this.r = Math.random() * 1.5 + 0.5;
      this.c = colors[Math.floor(Math.random() * colors.length)];
      this.a = Math.random() * 0.5 + 0.1;
    }
    update() {
      const dx = this.x - mX, dy = this.y - mY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        const f = (100 - dist) / 100;
        this.x += (dx / dist) * f * 2; this.y += (dy / dist) * f * 2;
      } else {
        this.x += this.vx; this.y += this.vy;
      }
      if (this.x < 0 || this.x > w) this.vx *= -1;
      if (this.y < 0 || this.y > h) this.vy *= -1;
    }
    draw() {
      ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.c},${this.a})`; ctx.fill();
    }
  }
  for (let i = 0; i < 60; i++) particles.push(new P());

  function anim() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => { p.update(); p.draw(); });

    // Connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 80) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(99,102,241,${(1 - d / 80) * 0.15})`;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(anim);
  }
  anim();
}

/* --- Intersection Observer (Counters & Progress Bars) --- */
const runCounter = (el) => {
  const target = +el.getAttribute('data-target');
  const start = performance.now();
  const animate = (now) => {
    const p = Math.min((now - start) / 2000, 1);
    el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3))); // ease-out
    if (p < 1) requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
};

const io = new IntersectionObserver((entries, obs) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      // Stats
      if (e.target.classList.contains('stat-val')) {
        runCounter(e.target);
        obs.unobserve(e.target);
      }
      // Bars
      if (e.target.classList.contains('m-bar')) {
        e.target.style.width = e.target.getAttribute('data-fill');
        obs.unobserve(e.target);
      }
    }
  });
}, { root: document.getElementById('mainScroll'), threshold: 0.1 });

document.querySelectorAll('.stat-val, .m-bar').forEach(el => io.observe(el));


/* --- Integrated Chatbot Engine --- */
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const chatMsgs = document.getElementById('chatMessages');
const chatTyping = document.getElementById('chatTyping');
const quickReplies = document.getElementById('quickReplies');

const kb = [
  { keys: ['price', 'cost', 'pricing'], reply: 'Our pricing is bespoke, built around ROI. Deployments typically start at $5K. Transmit your details via the Engage Protocol for an exact quote.' },
  { keys: ['service', 'capable', 'do you do', 'capabilities'], reply: 'We engineer Cognitive Agents, Intelligent RPA, Data Synthesis platforms, and Vision Systems.' },
  { keys: ['start', 'engage', 'initiate'], reply: 'Navigate to the Engage Protocol (section 4). Submit your parameters, and we will initiate the sequence.' }
];

const appendMsg = (text, isBot) => {
  if (!isBot && quickReplies) quickReplies.style.display = 'none';
  const div = document.createElement('div');
  div.className = `msg ${isBot ? 'bot-msg' : 'user-msg'}`;
  const bub = document.createElement('div');
  bub.className = 'chat-bubble'; bub.innerText = text;
  const time = document.createElement('span');
  time.className = 'msg-time'; time.innerText = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  div.appendChild(bub); div.appendChild(time);
  chatMsgs.appendChild(div);
  chatMsgs.scrollTop = chatMsgs.scrollHeight;
};

const handleChat = (txt) => {
  if (!txt) return;
  appendMsg(txt, false);
  if (chatInput) chatInput.value = '';

  chatTyping.style.display = 'flex';
  chatMsgs.scrollTop = chatMsgs.scrollHeight;

  setTimeout(() => {
    chatTyping.style.display = 'none';
    const str = txt.toLowerCase();
    let reply = "Acknowledged. Human-in-the-loop required for this query. Please use the Engage Protocol form.";
    for (const r of kb) { if (r.keys.some(k => str.includes(k))) { reply = r.reply; break; } }
    appendMsg(reply, true);
  }, 1000 + Math.random() * 500);
};

if (chatSend) chatSend.addEventListener('click', () => handleChat(chatInput.value.trim()));
if (chatInput) chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleChat(chatInput.value.trim()); });
document.querySelectorAll('.quick-replies button').forEach(b => {
  b.addEventListener('click', () => handleChat(b.getAttribute('data-msg')));
});

/* --- Contact Form --- */
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('formSubmitBtn');
    btn.innerHTML = `<span>Transmitting...</span>`;
    setTimeout(() => {
      document.getElementById('formSuccess').style.display = 'flex';
      btn.innerHTML = `<span>Transmit Payload</span><i data-lucide="radio"></i>`;
      lucide.createIcons();
      form.reset();
      setTimeout(() => document.getElementById('formSuccess').style.display = 'none', 4000);
    }, 1200);
  });
}
