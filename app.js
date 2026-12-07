/* ---------- Utility helpers ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const debounce = (fn, ms) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
};
const playClick = () => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 350;
  gain.gain.value = 0.05;
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.05);
};

/* ---------- Theme toggle (Evening Gallery) ---------- */
const themeToggle = $('#theme-toggle');
const body = document.body;
const setTheme = (dark) => {
  if (dark) {
    body.classList.add('dark-mode');
    themeToggle.textContent = 'Day';
  } else {
    body.classList.remove('dark-mode');
    themeToggle.textContent = 'Evening';
  }
  localStorage.setItem('darkMode', dark);
};
themeToggle.addEventListener('click', () => setTheme(!body.classList.contains('dark-mode')));
const saved = localStorage.getItem('darkMode') === 'true';
setTheme(saved);

/* ---------- Navigation ---------- */
const nav = $('#nav');
const navLinks = $$('.nav-links a');
const handleNavClick = e => {
  e.preventDefault();
  const target = e.currentTarget.getAttribute('href').slice(1);
  const el = $(`#${target}`);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
  playClick();
};
navLinks.forEach(a => a.addEventListener('click', handleNavClick));

/* ---------- Portfolio filtering ---------- */
const filterBtns = $$('#filters .filter-btn');
const portfolio = $('#portfolio');
const filter = category => {
  $$('.card').forEach(card => {
    const cat = card.dataset.cat;
    const match = category === 'all' || cat === category;
    card.style.opacity = match ? '1' : '0';
    card.style.pointerEvents = match ? '' : 'none';
  });
};
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter(btn.dataset.filter);
    playClick();
  });
});

/* ---------- Modal viewer ---------- */
const modal = $('#modal');
const modalClose = $('#modal-close');
const modalX = $('#modal-x');
const mTitle = $('#m-title');
const mArea = $('#m-area');
const mMat = $('#m-mat');
const mTime = $('#m-time');

const openModal = card => {
  mTitle.textContent = card.dataset.title;
  mArea.textContent = card.dataset.area;
  mMat.textContent = card.dataset.materials;
  mTime.textContent = card.dataset.timeline;
  modal.classList.add('show');
  playClick();
};
const closeModal = () => {
  modal.classList.remove('show');
  playClick();
};
$$('.card').forEach(card => {
  card.addEventListener('click', () => openModal(card));
});
modalClose.addEventListener('click', closeModal);
modalX.addEventListener('click', closeModal);
modal.addEventListener('click', e => {
  if (e.target === modal) closeModal();
});

/* ---------- Estimator ---------- */
const estType = $('#est-type');
const estArea = $('#est-area');
const estAreaVal = $('#est-area-val');
const estComplex = $('#est-complex');
const estResult = $('#est-result');

const calculateFee = () => {
  const type = parseFloat(estType.value);
  const area = parseInt(estArea.value, 10);
  const comp = parseFloat(estComplex.value);
  const base = area * type * comp * 1000; // base unit $1k per m²
  const min = Math.round(base * 0.8);
  const max = Math.round(base * 1.2);
  estResult.innerHTML = `Estimated Fee: <strong>$${min.toLocaleString()}M – $${max.toLocaleString()}M</strong>`;
};
estType.addEventListener('change', calculateFee);
estArea.addEventListener('input', () => {
  estAreaVal.textContent = `${estArea.value} m²`;
  calculateFee();
});
estComplex.addEventListener('change', calculateFee);
calculateFee();

/* ---------- Inquiry form ---------- */
const form = $('#inquiry');
const fields = {
  name: { el: $('#f-name'), err: $('#e-name'), val: v => v.trim() !== '' },
  email: { el: $('#f-email'), err: $('#e-email'), val: v => /\S+@\S+\.\S+/.test(v) },
  type: { el: $('#f-type'), err: $('#e-type'), val: v => v !== '' },
  msg: { el: $('#f-msg'), err: $('#e-msg'), val: v => v.trim().length >= 20 }
};
const validateField = key => {
  const f = fields[key];
  const valid = f.val(f.el.value);
  f.err.textContent = valid ? '' : `Please enter a valid ${key}`;
  return valid;
};
Object.keys(fields).forEach(k => {
  fields[k].el.addEventListener('input', () => validateField(k));
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const allValid = Object.keys(fields).every(k => validateField(k));
  if (!allValid) return;
  setTimeout(() => {
    $('#form-success').classList.remove('hidden');
    form.reset();
    Object.keys(fields).forEach(k => fields[k].err.textContent = '');
  }, 500);
  playClick();
});

/* ---------- Accessibility & UX ---------- */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('show')) closeModal();
});

/* ---------- Hero reveal on scroll ---------- */
const heroContent = $('.hero-content');
const heroMetrics = $('.hero-metrics');
const heroGrid = $('.hero-grid');

const heroObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      heroContent.style.opacity = '1';
      heroContent.style.transform = 'translateY(0)';
      heroMetrics.style.opacity = '1';
      heroMetrics.style.transform = 'translateY(0)';
      heroGrid.style.opacity = '1';
      heroObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

heroObserver.observe(document.querySelector('.hero'));

/* ---------- Card reveal on scroll ---------- */
const cards = $$('.card');
const cardObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

cards.forEach(card => cardObserver.observe(card));

/* ---------- Lazy background for hero grid (kept) ---------- */
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        heroGrid.style.backgroundImage = heroGrid.dataset.bg || '';
        observer.unobserve(heroGrid);
      }
    });
  },
  { threshold: 0.1 }
);
observer.observe(heroGrid);