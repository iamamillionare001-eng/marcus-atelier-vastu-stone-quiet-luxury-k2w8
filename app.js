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

/* Nav scroll effect */
const handleNavScroll = debounce(() => {
  if (window.scrollY > 50) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
}, 10);
window.addEventListener('scroll', handleNavScroll, { passive: true });

/* ---------- Portfolio filtering ---------- */
const filterBtns = $$('#filters .filter-btn');
const portfolio = $('#portfolio');
const cards = $$('.card');

const filter = category => {
  cards.forEach((card, index) => {
    const cat = card.dataset.cat;
    const match = category === 'all' || cat === category;
    if (match) {
      card.style.display = '';
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px) scale(0.98)';
      card.style.pointerEvents = '';
      // Staggered reveal
      requestAnimationFrame(() => {
        card.style.transition = 'opacity 0.5s var(--ease-out-expo), transform 0.5s var(--ease-out-expo)';
        card.style.transitionDelay = `${index * 60}ms`;
        card.style.opacity = '1';
        card.style.transform = 'translateY(0) scale(1)';
      });
    } else {
      card.style.transition = 'opacity 0.3s var(--ease-out-expo), transform 0.3s var(--ease-out-expo)';
      card.style.opacity = '0';
      card.style.transform = 'translateY(-20px) scale(0.98)';
      card.style.pointerEvents = 'none';
    }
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
  document.body.style.overflow = 'hidden';
  playClick();
};
const closeModal = () => {
  modal.classList.remove('show');
  document.body.style.overflow = '';
  playClick();
};
cards.forEach(card => {
  card.addEventListener('click', () => openModal(card));
  // Keyboard accessibility
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(card);
    }
  });
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `View details for ${card.dataset.title}`);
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
  estResult.innerHTML = `Estimated Fee: <strong>$${min.toLocaleString()} – $${max.toLocaleString()}</strong>`;
};
estType.addEventListener('change', calculateFee);
estArea.addEventListener('input', () => {
  estAreaVal.textContent = `${parseInt(estArea.value).toLocaleString()} m²`;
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
  f.err.classList.toggle('visible', !valid);
  f.el.style.borderColor = valid ? '' : '#c44';
  return valid;
};
Object.keys(fields).forEach(k => {
  fields[k].el.addEventListener('input', () => validateField(k));
  fields[k].el.addEventListener('blur', () => validateField(k));
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const allValid = Object.keys(fields).every(k => validateField(k));
  if (!allValid) return;
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting…';
  setTimeout(() => {
    $('#form-success').classList.remove('hidden');
    form.reset();
    Object.keys(fields).forEach(k => {
      fields[k].err.textContent = '';
      fields[k].err.classList.remove('visible');
      fields[k].el.style.borderColor = '';
    });
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Inquiry';
  }, 800);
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
      heroContent.classList.add('revealed');
      heroObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -100px 0px' });

heroObserver.observe(document.querySelector('.hero'));

/* ---------- Section reveal on scroll ---------- */
const sections = $$('.section');
const sectionObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

sections.forEach(section => sectionObserver.observe(section));

/* ---------- Card reveal on scroll (staggered) ---------- */
const cardObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const index = Array.from(cards).indexOf(entry.target);
      entry.target.style.setProperty('--delay', index % 6);
      entry.target.classList.add('revealed');
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

cards.forEach(card => cardObserver.observe(card));

/* ---------- Parallax hero grid ---------- */
let ticking = false;
const heroSection = $('.hero');
const handleParallax = () => {
  if (!heroSection) return;
  const rect = heroSection.getBoundingClientRect();
  const scrolled = -rect.top;
  if (rect.bottom > 0 && rect.top < window.innerHeight) {
    heroGrid.style.transform = `translateY(${scrolled * 0.3}px) scale(1.02)`;
  }
  ticking = false;
};
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(handleParallax);
    ticking = true;
  }
}, { passive: true });

/* ---------- Mouse move subtle parallax on cards ---------- */
const handleCardParallax = e => {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = (y - centerY) / centerY * 3;
  const rotateY = (centerX - x) / centerX * 3;
  card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.01)`;
};
const resetCardParallax = e => {
  e.currentTarget.style.transform = '';
};
cards.forEach(card => {
  card.addEventListener('mousemove', handleCardParallax);
  card.addEventListener('mouseleave', resetCardParallax);
});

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

/* ---------- Smooth scroll polyfill for older browsers ---------- */
document.documentElement.style.scrollBehavior = 'smooth';