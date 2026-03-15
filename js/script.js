/* ============================================================
   AISHTHETIC PORTFOLIO - script.js
   Author: Aishley Lazaro Bundalian
   ============================================================ */

// ======================== DARK/LIGHT MODE ========================
const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
}

// ======================== NAVBAR SCROLL ========================
const header = document.querySelector('header');
window.addEventListener('scroll', () => {
  if (header) header.classList.toggle('scrolled', window.scrollY > 50);
});

// ======================== ACTIVE NAV LINK ========================
const navLinks = document.querySelectorAll('nav ul a');
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
navLinks.forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// ======================== HAMBURGER MENU ========================
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ======================== SCROLL REVEAL ========================
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 90);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => revealObserver.observe(el));

// ======================== BACK TO TOP ========================
const backToTop = document.getElementById('back-to-top');
if (backToTop) {
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 400);
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ======================== READING PROGRESS ========================
const progressBar = document.getElementById('progress-bar') || document.querySelector('.article-progress');
if (progressBar) {
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  });
}

// ======================== TYPING EFFECT ========================
const typingEl = document.getElementById('typing-text');
if (typingEl) {
  const phrases = [
    'Web Developer',
    'UI/UX Designer Enthusiast',
    'Video Editor',
    'Front-End Developer',
    'Creative Problem Solver'
  ];
  let phraseIdx = 0, charIdx = 0, deleting = false;
  function type() {
    const current = phrases[phraseIdx];
    if (!deleting) {
      typingEl.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
    } else {
      typingEl.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
      }
    }
    setTimeout(type, deleting ? 60 : 90);
  }
  type();
}

// ======================== CONTACT FORM — Formspree ========================
const contactForm = document.getElementById('contact-form');
if (contactForm) {

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.add('show'); }
  }

  function clearErrors() {
    contactForm.querySelectorAll('.form-error').forEach(el => el.classList.remove('show'));
  }

  function setSubmitState(btn, loading) {
    btn.disabled = loading;
    btn.innerHTML = loading
      ? '<i class="fas fa-spinner fa-spin"></i> Sending...'
      : '<i class="fas fa-paper-plane"></i> Send Message';
  }

  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearErrors();

    let valid = true;
    const name    = this.querySelector('#name');
    const email   = this.querySelector('#email');
    const subject = this.querySelector('#subject');
    const message = this.querySelector('#message');
    const btn     = this.querySelector('.btn-submit');

    if (!name.value.trim()) {
      showError('name-error', 'Please enter your name.'); valid = false;
    }
    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      showError('email-error', 'Please enter a valid email address.'); valid = false;
    }
    if (!subject.value.trim()) {
      showError('subject-error', 'Please enter a subject.'); valid = false;
    }
    if (!message.value.trim() || message.value.trim().length < 10) {
      showError('message-error', 'Message must be at least 10 characters.'); valid = false;
    }

    if (!valid) return;

    setSubmitState(btn, true);

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(contactForm)
      });

      if (response.ok) {
        setSubmitState(btn, false);
        contactForm.style.display = 'none';
        const success = document.getElementById('form-success');
        if (success) success.style.display = 'block';
        setTimeout(() => {
          contactForm.style.display = 'block';
          if (success) success.style.display = 'none';
          contactForm.reset();
        }, 4500);
      } else {
        throw new Error('Server error');
      }
    } catch (err) {
      setSubmitState(btn, false);
      showError('message-error', 'Failed to send. Please email me directly at aishley3017@gmail.com');
    }
  });
}