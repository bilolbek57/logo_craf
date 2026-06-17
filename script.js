'use strict';

/* ══════════════════════════════════════════════════════
   LogoCraft — script.js
   1:1 replica of the React app's functionality
══════════════════════════════════════════════════════ */

// ── App state ────────────────────────────────────────
const state = {
  colors:          [],
  selectedStyle:   '',
  selectedFont:    '',
  selectedPackage: 'Premium',
  hasImage:        false,
};

// Font CSS lookup (mirrors FONTS array in Home.tsx)
const FONT_STYLES = {
  'Classic Serif': "font-family:'Playfair Display',serif; letter-spacing:.05em;",
  'Modern Sans':   "font-family:'Inter',sans-serif; font-weight:500; letter-spacing:-.01em;",
  'Geometric':     "font-family:'Inter',sans-serif; font-weight:700; text-transform:uppercase; letter-spacing:.18em; font-size:1.8rem;",
  'Script':        "font-family:'Playfair Display',serif; font-style:italic;",
  'Display':       "font-family:'Playfair Display',serif; font-weight:600; letter-spacing:-.03em;",
  'Monospace':     "font-family:Menlo,monospace; text-transform:uppercase; letter-spacing:.14em; font-size:1.6rem;",
};

const STYLES = [
  { id:'Minimal',   desc:'Clean geometric' },
  { id:'Luxury',    desc:'Elegant serif'   },
  { id:'Gaming',    desc:'Bold dynamic'    },
  { id:'Tech',      desc:'Precise icon'    },
  { id:'Modern',    desc:'Contemporary'    },
  { id:'Signature', desc:'Handcrafted script' },
];

const PACKAGES = [
  {
    id:'Basic',   price:'$99',  delivery:'5 days', popular:false,
    features:['2 logo concepts','2 revision rounds','PNG & JPG files','Source file'],
  },
  {
    id:'Premium', price:'$199', delivery:'3 days', popular:true,
    features:['5 logo concepts','Unlimited revisions','Full vector files','Brand color guide','Social media kit'],
  },
  {
    id:'Ultimate',price:'$349', delivery:'24 hrs', popular:false,
    features:['10 logo concepts','Unlimited revisions','Full brand identity','Style guide','Priority support','All file formats'],
  },
];

// SVG paths for gallery logo marks (mirrors GalleryLogos in Home.tsx)
const GALLERY_SVGS = {
  Minimal:`<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="48" cy="60" r="24" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="72" cy="60" r="24" stroke="currentColor" stroke-width="1.5"/>
    <line x1="48" y1="36" x2="72" y2="36" stroke="currentColor" stroke-width="1.5"/>
    <line x1="48" y1="84" x2="72" y2="84" stroke="currentColor" stroke-width="1.5"/>
  </svg>`,
  Luxury:`<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M36 84L60 24L84 84" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M47 66h26" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M30 84h12M78 84h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  Gaming:`<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M60 18L96 42v36L60 102L24 78V42L60 18z" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    <path d="M42 54l18 18 18-18" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  Tech:`<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="28" y="28" width="64" height="64" rx="12" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="60" cy="60" r="14" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>
    <circle cx="60" cy="60" r="4" fill="currentColor"/>
    <path d="M60 18v10M60 92v10M18 60h10M92 60h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  Modern:`<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 90V30c0 0 0 0 30 0s30 30 30 30s0 30-30 30H30z"
      fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/>
  </svg>`,
  Signature:`<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 72c12-28 24-40 36-12c12 28 24 14 36-28"
      stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M54 66c6 6 18 6 24-6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="24" y1="92" x2="96" y2="92" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.4"/>
  </svg>`,
};

// ── Init ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();
  buildStyleGrid();
  buildFontGrid();
  buildPackages();
  buildGallery('Minimal');
  initReveal();
  selectPackage('Premium');

  // Close modal on overlay click
  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.add('hidden'); });
  });
});

// ── Navigation ────────────────────────────────────────
function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior:'smooth' });
}
function toggleMobileMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}
function closeMobileMenu() {
  document.getElementById('navLinks').classList.remove('open');
}

// ── Scroll reveal (IntersectionObserver) ─────────────
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

  // Hero is visible on load — reveal immediately
  setTimeout(() => {
    const hero = document.getElementById('heroReveal');
    if (hero) hero.classList.add('visible');
  }, 80);
}

// ── Gallery ───────────────────────────────────────────
function buildGallery(activeStyle) {
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = '';

  STYLES.filter(s => s.id === activeStyle).forEach(s => {
    const card = document.createElement('div');
    card.className = 'gallery-card shimmer-hover';
    card.innerHTML = `
      ${GALLERY_SVGS[s.id]}
      <div class="gallery-card-overlay">
        <div class="section-eyebrow" style="font-size:.625rem">${s.id}</div>
        <p>${s.desc}</p>
        <button class="btn-luxury" onclick="pickStyleAndScroll('${s.id}')">Order This Style</button>
      </div>`;
    grid.appendChild(card);
  });
}

function setGallery(btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  buildGallery(btn.dataset.style);
}

function pickStyleAndScroll(styleId) {
  selectStyle(styleId);
  scrollToSection('order');
}

// ── Style selector ────────────────────────────────────
function buildStyleGrid() {
  const grid = document.getElementById('styleGrid');
  STYLES.forEach(s => {
    const card = document.createElement('div');
    card.className = 'style-card';
    card.id = 'style-card-' + s.id;
    card.innerHTML = `
      <div style="font-size:.875rem;font-weight:500">${s.id}</div>
      <div style="font-size:.75rem;color:hsl(var(--muted-foreground));margin-top:.25rem">${s.desc}</div>`;
    card.onclick = () => selectStyle(s.id);
    grid.appendChild(card);
  });
}

function selectStyle(id) {
  state.selectedStyle = id;
  document.querySelectorAll('.style-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('style-card-' + id)?.classList.add('selected');
  document.getElementById('sum-style').textContent = id;
  const badge = document.getElementById('previewStyleBadge');
  badge.textContent = id;
  badge.classList.remove('hidden');
}

// ── Font selector ─────────────────────────────────────
function buildFontGrid() {
  const grid = document.getElementById('fontGrid');
  Object.entries(FONT_STYLES).forEach(([name, css]) => {
    const card = document.createElement('div');
    card.className = 'style-card';
    card.id = 'font-card-' + name.replace(/ /g,'_');
    card.innerHTML = `<div style="font-size:.875rem;${css}">${name}</div>`;
    card.onclick = () => selectFont(name, css);
    grid.appendChild(card);
  });
}

function selectFont(name, css) {
  state.selectedFont = name;
  document.querySelectorAll('#fontGrid .style-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('font-card-' + name.replace(/ /g,'_'))?.classList.add('selected');
  document.getElementById('sum-font').textContent = name;
  // Apply to preview brand name
  const brand = document.getElementById('previewBrand');
  const current = brand.style.cssText.replace(/color:[^;]+;?/, '').replace(/transition:[^;]+;?/, '');
  brand.setAttribute('style', css + ';color:' + (state.colors[0] || 'hsl(var(--foreground))') + ';transition:color .3s;');
}

// ── Packages ──────────────────────────────────────────
function buildPackages() {
  const grid = document.getElementById('packagesGrid');
  PACKAGES.forEach(pkg => {
    const card = document.createElement('div');
    card.className = `pkg-card${pkg.popular ? ' popular' : ''}`;
    card.id = 'pkg-card-' + pkg.id;
    card.onclick = () => selectPackage(pkg.id);
    card.innerHTML = `
      ${pkg.popular ? '<div class="pkg-badge">Most Popular</div>' : ''}
      <div class="pkg-tier">${pkg.id}</div>
      <div class="pkg-price">${pkg.price}</div>
      <div class="pkg-delivery">Delivery in ${pkg.delivery}</div>
      <ul class="pkg-features">
        ${pkg.features.map(f => `<li><div class="pkg-check">✓</div><span>${f}</span></li>`).join('')}
      </ul>
      <button class="pkg-select-btn" id="pkg-btn-${pkg.id}">Select Package</button>`;
    grid.appendChild(card);
  });
}

function selectPackage(id) {
  state.selectedPackage = id;
  document.querySelectorAll('.pkg-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.pkg-select-btn').forEach(b => {
    b.classList.remove('active');
    b.textContent = 'Select Package';
  });
  document.getElementById('pkg-card-' + id)?.classList.add('selected');
  const btn = document.getElementById('pkg-btn-' + id);
  if (btn) { btn.classList.add('active'); btn.textContent = 'Selected'; }
  document.getElementById('sum-package').textContent = id;
}

// ── Colors ────────────────────────────────────────────
function addColor() {
  const val = document.getElementById('colorPicker').value;
  if (state.colors.length >= 3 || state.colors.includes(val)) return;
  state.colors.push(val);
  renderColorChips();
  updatePreviewPalette();
}

function removeColor(color) {
  state.colors = state.colors.filter(c => c !== color);
  renderColorChips();
  updatePreviewPalette();
}

function renderColorChips() {
  document.getElementById('colorChips').innerHTML = state.colors.map(c => `
    <div class="color-chip" style="background:${c}">
      <button class="color-chip-remove" onclick="removeColor('${c}')">✕</button>
    </div>`).join('');
}

function updatePreviewPalette() {
  const el = document.getElementById('previewPalette');
  if (state.colors.length === 0) {
    el.innerHTML = '<span style="font-size:.75rem;font-style:italic;color:hsl(var(--muted-foreground))">None selected</span>';
  } else {
    el.innerHTML = state.colors.map(c =>
      `<div class="palette-dot" style="background:${c}" title="${c}"></div>`
    ).join('');
  }
  // Update glow behind preview
  const glow = document.getElementById('previewGlow');
  if (state.colors[0]) {
    glow.style.background = `radial-gradient(ellipse 70% 60% at 50% 50%, ${state.colors[0]}18 0%, transparent 70%)`;
  } else {
    glow.style.background = '';
  }
  // Update brand name color
  const brand = document.getElementById('previewBrand');
  if (state.colors[0]) brand.style.color = state.colors[0];
  else brand.style.color = 'hsl(var(--foreground))';
  // Update slogan color
  if (state.colors[1]) document.getElementById('previewSlogan').style.color = state.colors[1];
}

// ── Live preview update ───────────────────────────────
function updatePreview() {
  const brandVal = document.getElementById('brandName').value.trim();
  const sloganVal = document.getElementById('slogan').value.trim();
  const nameVal   = document.getElementById('fullName').value.trim();

  // Brand name
  const brandEl = document.getElementById('previewBrand');
  if (brandVal) {
    brandEl.textContent = brandVal;
    brandEl.classList.remove('placeholder');
  } else {
    brandEl.textContent = 'Brand Name';
    brandEl.classList.add('placeholder');
  }

  // Slogan
  const sloganEl = document.getElementById('previewSlogan');
  if (sloganVal) {
    sloganEl.textContent = sloganVal;
    sloganEl.classList.remove('hidden');
  } else {
    sloganEl.classList.add('hidden');
  }

  // Summary customer name
  document.getElementById('sum-name').textContent = nameVal || '—';
}

function updateSummary() {
  const cat = document.getElementById('category').value;
  document.getElementById('sum-category').textContent = cat || '—';
}

// ── Image upload ──────────────────────────────────────
function handleImgUpload(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = () => {
    document.getElementById('previewImg').src = reader.result;
    document.getElementById('uploadPlaceholder').classList.add('hidden');
    document.getElementById('uploadPreview').classList.remove('hidden');
    state.hasImage = true;
  };
  reader.readAsDataURL(file);
}

function handleImgDrop(e) {
  e.preventDefault();
  const file = e.dataTransfer?.files[0];
  if (!file) return;
  handleImgUpload({ files: [file] });
}

function removeImg(e) {
  e.stopPropagation();
  document.getElementById('previewImg').src = '';
  document.getElementById('imgInput').value = '';
  document.getElementById('uploadPlaceholder').classList.remove('hidden');
  document.getElementById('uploadPreview').classList.add('hidden');
  state.hasImage = false;
}

// ── Validation ────────────────────────────────────────
function validate() {
  let ok = true;
  const rules = [
    { id:'fullName',  errId:'err-fullName',  msg:'Full name is required.' },
    { id:'telegram',  errId:'err-telegram',  msg:'Telegram username is required.' },
    { id:'email',     errId:'err-email',     msg:'', isEmail:true },
    { id:'brandName', errId:'err-brandName', msg:'Brand name is required.' },
  ];
  rules.forEach(r => {
    const input = document.getElementById(r.id);
    const errEl = document.getElementById(r.errId);
    const val = input.value.trim();
    let msg = '';
    if (!val) {
      msg = r.isEmail ? 'Email is required.' : r.msg;
    } else if (r.isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      msg = 'Enter a valid email.';
    }
    if (msg) {
      input.classList.add('error');
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
      ok = false;
    } else {
      input.classList.remove('error');
      errEl.classList.add('hidden');
    }
  });
  return ok;
}

function clearErr(id) {
  const el = document.getElementById(id);
  const errEl = document.getElementById('err-' + id);
  if (el) el.classList.remove('error');
  if (errEl) errEl.classList.add('hidden');
}

// ── Submit ────────────────────────────────────────────
async function handleSubmit() {
  if (!validate()) {
    document.getElementById('order').scrollIntoView({ behavior:'smooth' });
    return;
  }

  const btn = document.getElementById('submitBtn');
  const inner = document.getElementById('submitBtnInner');
  btn.disabled = true;
  inner.innerHTML = '<span class="spinner"></span> Sending Order…';

  const payload = {
    fullName:         document.getElementById('fullName').value.trim(),
    telegramUsername: document.getElementById('telegram').value.trim().replace(/^@/,''),
    email:            document.getElementById('email').value.trim(),
    brand:            document.getElementById('brandName').value.trim(),
    slogan:           document.getElementById('slogan').value.trim(),
    colors:           state.colors,
    style:            state.selectedStyle,
    font:             state.selectedFont,
    category:         document.getElementById('category').value,
    notes:            document.getElementById('notes').value.trim(),
    package:          state.selectedPackage,
    hasInspiration:   state.hasImage,
  };

  try {
    const res  = await fetch('/api/order', {
      method:  'POST',
      headers: { 'Content-Type':'application/json' },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      resetForm(document.getElementById('previewBrand').removeAttribute('style'));
      showModal('modalSuccess');
    } else {
      showError(data.error || 'Something went wrong. Please try again.');
    }
  } catch {
    showError('Network error. Please check your connection and try again.');
  } finally {
    btn.disabled = false;
    inner.innerHTML = `
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
        <line x1="22" y1="2" x2="11" y2="13"/>
        <polygon points="22 2 15 22 11 13 2 9 22 2"/>
      </svg>
      Send Order`;
  }
}

function resetForm() {
  ['fullName','telegram','email','brandName','slogan','notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('category').value = '';
  state.colors = []; state.selectedStyle = ''; state.selectedFont = ''; state.hasImage = false;
  renderColorChips(); updatePreviewPalette();
  document.querySelectorAll('.style-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('previewBrand').textContent = 'Brand Name';
  document.getElementById('previewBrand').classList.add('placeholder');
  document.getElementById('previewBrand').style = '';
  document.getElementById('previewSlogan').classList.add('hidden');
  document.getElementById('previewStyleBadge').classList.add('hidden');
  document.getElementById('sum-name').textContent = '—';
  document.getElementById('sum-category').textContent = '—';
  document.getElementById('sum-style').textContent = '—';
  document.getElementById('sum-font').textContent = '—';
  removeImg({ stopPropagation:()=>{} });
  selectPackage('Premium');
}

// ── Modals ────────────────────────────────────────────
function showModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
function showError(msg) {
  document.getElementById('errorMsg').textContent = msg;
  showModal('modalError');
}
