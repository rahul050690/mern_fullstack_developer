// --- Data (Edit this to make it yours) ---
const profile = {
  name: "Your Name",
  tagline: "I build modern web experiences.",
  about: "Passionate developer with a focus on creating delightful, performant applications.",
  avatarUrl: "",
  socials: [
    { label: "GitHub", url: "https://github.com/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/" },
    { label: "Twitter", url: "https://twitter.com/" }
  ],
  skills: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Node.js", "Tailwind", "Git", "REST", "SQL"],
  experience: [
    { role: "Frontend Developer", company: "Acme Inc.", period: "2022 — Present", summary: "Building accessible web apps with React and TypeScript." },
    { role: "Web Developer", company: "Startup XYZ", period: "2020 — 2022", summary: "Implemented end-to-end features and optimized performance." }
  ],
  projects: [
    { title: "Portfolio Site", description: "A data-driven personal portfolio.", tags: ["HTML", "CSS", "JS"], image: "", url: "#", source: "#" },
    { title: "Weather App", description: "Forecasts with geolocation and charts.", tags: ["React", "API"], image: "", url: "#", source: "#" },
    { title: "Task Manager", description: "Organize tasks with drag and drop.", tags: ["TypeScript", "React"], image: "", url: "#", source: "#" },
    { title: "Chat Widget", description: "Embeddable customer support chat.", tags: ["Node.js", "WebSocket"], image: "", url: "#", source: "#" }
  ]
};

// --- Helpers ---
const qs = (s, el = document) => el.querySelector(s);
const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  const toggle = qs('#themeToggle');
  if (toggle) toggle.textContent = theme === 'light' ? '🌙' : '🌞';
}

function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved) return setTheme(saved);
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  setTheme(prefersLight ? 'light' : 'dark');
}

function toggleMenu() {
  qs('#nav').classList.toggle('open');
}

// --- Rendering ---
function renderProfile() {
  qs('#heroName').textContent = profile.name;
  qs('#footerName').textContent = profile.name;
  qs('#heroTagline').textContent = profile.tagline;
  qs('#aboutText').textContent = profile.about;
  const avatar = qs('#heroAvatar');
  if (profile.avatarUrl) {
    avatar.style.setProperty('--avatar-url', `url(${profile.avatarUrl})`);
    avatar.style.backgroundImage = 'linear-gradient(135deg, var(--primary), var(--accent))';
    avatar.style.setProperty('background-image', '');
    const pseudo = document.createElement('style');
    pseudo.textContent = `.avatar::after{background-image:url(${profile.avatarUrl})}`;
    document.head.appendChild(pseudo);
  }
  qs('#year').textContent = new Date().getFullYear();

  const socials = qs('#socialLinks');
  socials.innerHTML = profile.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join('');
}

function renderChips() {
  const skills = qs('#skillsList');
  skills.innerHTML = profile.skills.map(s => `<span class="chip" data-reveal>${s}</span>`).join('');
}

function renderExperience() {
  const wrap = qs('#experienceTimeline');
  wrap.innerHTML = profile.experience.map(exp => `
    <article class="timeline-item" data-reveal>
      <h3>${exp.role} — ${exp.company}</h3>
      <div class="meta">${exp.period}</div>
      <p>${exp.summary}</p>
    </article>
  `).join('');
}

function uniqueTags() {
  return Array.from(new Set(profile.projects.flatMap(p => p.tags)));
}

function renderFilters() {
  const filters = qs('#projectFilters');
  const tags = uniqueTags();
  const allBtn = `<button class="filter-btn active" data-tag="all">All</button>`;
  const tagBtns = tags.map(t => `<button class="filter-btn" data-tag="${t}">${t}</button>`).join('');
  filters.innerHTML = allBtn + tagBtns;
}

function renderProjects({ q = '', tag = 'all' } = {}) {
  const grid = qs('#projectsGrid');
  const normalized = q.trim().toLowerCase();
  const filtered = profile.projects.filter(p => {
    const matchesQuery = !normalized || [p.title, p.description, ...p.tags].join(' ').toLowerCase().includes(normalized);
    const matchesTag = tag === 'all' || p.tags.includes(tag);
    return matchesQuery && matchesTag;
  });

  grid.innerHTML = filtered.map(p => `
    <article class="card" data-reveal>
      <div class="thumb" style="background-image:url('${p.image || ''}')"></div>
      <div class="content">
        <h3>${p.title}</h3>
        <p>${p.description}</p>
        <div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
      <div class="actions">
        ${p.url ? `<a class="btn" href="${p.url}" target="_blank" rel="noopener">Live</a>` : ''}
        ${p.source ? `<a class="btn" href="${p.source}" target="_blank" rel="noopener">Source</a>` : ''}
      </div>
    </article>
  `).join('');
}

// --- Interactions ---
function setupFiltering() {
  const search = qs('#projectSearch');
  const filters = qs('#projectFilters');
  let activeTag = 'all';
  let q = '';

  search.addEventListener('input', () => {
    q = search.value;
    renderProjects({ q, tag: activeTag });
    revealOnScroll();
  });

  filters.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeTag = btn.dataset.tag;
    qsa('.filter-btn', filters).forEach(b => b.classList.toggle('active', b === btn));
    renderProjects({ q, tag: activeTag });
    revealOnScroll();
  });
}

function setupThemeToggle() {
  qs('#themeToggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

function setupMenuToggle() {
  qs('#menuToggle').addEventListener('click', toggleMenu);
  qsa('.nav-link').forEach(l => l.addEventListener('click', () => qs('#nav').classList.remove('open')));
}

function setupActiveNav() {
  const links = qsa('.nav-link');
  const sections = links.map(l => qs(l.getAttribute('href')));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = '#' + entry.target.id;
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === id));
      }
    })
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0.01 });

  sections.forEach(s => s && observer.observe(s));
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setupContactForm() {
  const form = qs('#contactForm');
  const status = qs('#formStatus');
  const fields = {
    name: qs('#name'),
    email: qs('#email'),
    message: qs('#message')
  };
  function setError(field, msg) { qs(`.error[data-for="${field}"]`).textContent = msg || ''; }
  function clearErrors() { Object.keys(fields).forEach(f => setError(f, '')); }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();
    let ok = true;
    if (!fields.name.value.trim()) { setError('name', 'Please enter your name'); ok = false; }
    if (!validateEmail(fields.email.value)) { setError('email', 'Enter a valid email'); ok = false; }
    if (!fields.message.value.trim()) { setError('message', 'Please enter a message'); ok = false; }
    if (!ok) return;

    status.textContent = 'Sending...';
    // Demo: simulate send
    setTimeout(() => {
      status.textContent = 'Message sent! I will get back to you soon.';
      status.style.color = 'var(--success)';
      form.reset();
    }, 900);
  });
}

// Reveal animations
function revealOnScroll() {
  const elements = qsa('[data-reveal]:not(.visible)');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    })
  }, { threshold: 0.08 });
  elements.forEach(el => observer.observe(el));
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  setupThemeToggle();
  setupMenuToggle();
  setupActiveNav();

  renderProfile();
  renderChips();
  renderExperience();
  renderFilters();
  renderProjects();
  setupFiltering();
  setupContactForm();
  revealOnScroll();
});


