/* ============================================================
   AISHTHETIC PORTFOLIO - script.js
   Author: Aishley Lazaro Bundalian
   The initial theme is applied by a small inline script in each page's <head>
   so the page never flashes the wrong colours.
   ============================================================ */

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ======================== THEME ========================
function storedTheme() {
  try { return localStorage.getItem('theme'); } catch (e) { return null; }
}

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
}

applyTheme(root.getAttribute('data-theme') || 'light');

const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* private mode: theme still applies for this page */ }
  });
}

// Follow the OS setting until the visitor picks a theme themselves.
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (!storedTheme()) applyTheme(e.matches ? 'dark' : 'light');
});

// ======================== HEADER ========================
const header = document.querySelector('.site-header');
const backToTop = document.getElementById('back-to-top');

function onScroll() {
  const y = window.scrollY;
  if (header) header.classList.toggle('scrolled', y > 8);
  if (backToTop) backToTop.classList.toggle('visible', y > 600);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    const main = document.getElementById('main');
    if (main) main.focus({ preventScroll: true });
  });
}

// ======================== MOBILE MENU ========================
const menuBtn = document.getElementById('menu-btn');
const mobileNav = document.getElementById('mobile-nav');

function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mobileNav.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) mobileNav.querySelector('a').focus();
}

if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileNav.hidden) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  // Keep Tab inside the open menu (its links + the close button).
  mobileNav.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const links = mobileNav.querySelectorAll('a');
    const last = links[links.length - 1];
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      menuBtn.focus();
    }
  });

  // Close if the viewport grows past the mobile breakpoint while open.
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => {
    if (e.matches && !mobileNav.hidden) setMenu(false);
  });
}

// ============================================================
// PAGE CONTENT: everything inside <main>. These run on load and again
// whenever soft navigation (bottom of this file) swaps in a new page.
// Each returns a cleanup function (or nothing) for when the page leaves.
// ============================================================

// ======================== SCROLL REVEAL ========================
function initReveal(root) {
  const revealEls = root.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window && !reduceMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }
  revealEls.forEach((el) => el.classList.add('visible'));
  return null;
}

// ======================== SKILL SHOWCASE ========================
// Each .skill-chip types its data-role into the tagline and shows its data-detail.
// Hovering (mouse) or clicking/Enter (any device) picks a skill; otherwise it
// cycles on its own and pauses while the visitor hovers or focuses it.
// The typing runs even with "reduce motion" on: it's changing text, not movement,
// and the pause button lets anyone stop the rotation (WCAG 2.2.2).
// Screen readers get the static list, plus an announcement only when they pick a chip.
function initShowcase(root) {
  const showcase = root.querySelector('[data-skill-showcase]');
  if (!showcase) return null;
  const out = document.getElementById('typing-text');
  const chips = Array.from(showcase.querySelectorAll('.skill-chip'));
  const caption = showcase.querySelector('.skill-caption');
  const live = document.getElementById('skill-live');
  const pauseBtn = document.getElementById('skill-pause');
  const canHover = window.matchMedia('(hover: hover)').matches;
  const NBSP = '\u00A0';
  let typeTimer = null;
  let cycleTimer = null;
  let hoverTimer = null;
  let current = 0;
  let hovering = false;
  let stopped = false;

  // Erase back to the shared prefix, then type the rest.
  function typeTo(text) {
    clearTimeout(typeTimer);
    const step = () => {
      const shown = out.textContent === NBSP ? '' : out.textContent;
      if (!text.startsWith(shown)) {
        out.textContent = shown.slice(0, -1) || NBSP;
        typeTimer = setTimeout(step, 30);
      } else if (shown.length < text.length) {
        out.textContent = text.slice(0, shown.length + 1);
        typeTimer = setTimeout(step, 60);
      }
    };
    step();
  }

  function select(i, byUser) {
    if (i === current && out.textContent === chips[i].dataset.role) return;
    current = i;
    chips.forEach((chip, j) => chip.setAttribute('aria-pressed', String(j === i)));
    caption.textContent = chips[i].dataset.detail;
    caption.classList.remove('swap');
    void caption.offsetWidth; // restart the fade-in
    caption.classList.add('swap');
    if (byUser && live) live.textContent = `${chips[i].dataset.role}. ${chips[i].dataset.detail}`;
    typeTo(chips[i].dataset.role);
  }

  function scheduleNext(delay) {
    clearTimeout(cycleTimer);
    if (stopped) return;
    cycleTimer = setTimeout(() => {
      if (!hovering) select((current + 1) % chips.length, false);
      scheduleNext(4000);
    }, delay);
  }

  chips.forEach((chip, i) => {
    chip.addEventListener('click', () => {
      select(i, true);
      scheduleNext(9000); // give the visitor time to read before moving on
    });
    if (canHover) {
      chip.addEventListener('mouseenter', () => {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => select(i, false), 120); // ignore quick fly-overs
      });
      chip.addEventListener('mouseleave', () => clearTimeout(hoverTimer));
    }
  });

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      stopped = !stopped;
      pauseBtn.setAttribute('aria-pressed', String(stopped));
      pauseBtn.setAttribute('aria-label', stopped ? 'Resume skill rotation' : 'Pause skill rotation');
      pauseBtn.querySelector('i').className = stopped ? 'fas fa-play' : 'fas fa-pause';
      if (stopped) clearTimeout(cycleTimer); else scheduleNext(1500);
    });
  }

  // Arrow keys move between chips like a toolbar.
  showcase.querySelector('.skill-chips').addEventListener('keydown', (e) => {
    const i = chips.indexOf(document.activeElement);
    if (i === -1 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const next = (i + (e.key === 'ArrowRight' ? 1 : chips.length - 1)) % chips.length;
    chips[next].focus();
  });

  showcase.addEventListener('mouseenter', () => { hovering = true; });
  showcase.addEventListener('mouseleave', () => { hovering = false; });
  showcase.addEventListener('focusin', () => { hovering = true; });
  showcase.addEventListener('focusout', () => { hovering = false; });

  scheduleNext(2500);
  return () => { clearTimeout(typeTimer); clearTimeout(cycleTimer); clearTimeout(hoverTimer); };
}

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// ======================== FILTERS (projects + certifications) ========================
// <div data-filter-for="list-id"> holds .chip buttons with data-filter="value" ("all" shows everything).
// Items in #list-id carry data-tags="value1 value2".
function initFilters(root) {
root.querySelectorAll('[data-filter-for]').forEach((bar) => {
  const list = document.getElementById(bar.dataset.filterFor);
  if (!list) return;
  const items = list.querySelectorAll('[data-tags]');
  const chips = bar.querySelectorAll('.chip');
  const status = document.getElementById(bar.dataset.filterStatus);
  const empty = list.querySelector('.empty-state');
  const noun = bar.dataset.noun || 'items';

  if (status) status.textContent = `Showing all ${items.length} ${noun}`;

  chips.forEach((chip) => {
    const value = chip.dataset.filter;
    const count = value === 'all'
      ? items.length
      : Array.from(items).filter((it) => it.dataset.tags.split(' ').includes(value)).length;
    const badge = chip.querySelector('.count');
    if (badge) badge.textContent = count;

    chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      let shown = 0;
      items.forEach((it) => {
        const match = value === 'all' || it.dataset.tags.split(' ').includes(value);
        it.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
      if (status) {
        status.textContent = value === 'all'
          ? `Showing all ${shown} ${noun}`
          : `Showing ${shown} of ${items.length} ${noun} · ${chip.dataset.label || chip.textContent.trim()}`;
      }
    });
  });
});
}

// ======================== CONTACT FORM — Formspree ========================
function initContact(root) {
  const contactForm = root.querySelector('#contact-form');
  if (!contactForm) return;
  const FALLBACK_EMAIL = 'lazaroaishley776@gmail.com';
  const btn = contactForm.querySelector('.btn-submit');
  const success = document.getElementById('form-success');

  function showError(field, msg) {
    const el = document.getElementById(field.id + '-error');
    field.setAttribute('aria-invalid', 'true');
    if (el) { el.textContent = msg; el.classList.add('show'); }
  }

  function clearErrors() {
    contactForm.querySelectorAll('.form-error').forEach((el) => el.classList.remove('show'));
    contactForm.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  }

  function setLoading(loading) {
    btn.disabled = loading;
    btn.innerHTML = loading
      ? '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending…'
      : '<i class="fas fa-paper-plane" aria-hidden="true"></i> Send message';
  }

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const name = contactForm.querySelector('#name');
    const email = contactForm.querySelector('#email');
    const subject = contactForm.querySelector('#subject');
    const message = contactForm.querySelector('#message');
    const invalid = [];

    if (!name.value.trim()) { showError(name, 'Please enter your name.'); invalid.push(name); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { showError(email, 'Please enter a valid email address.'); invalid.push(email); }
    if (!subject.value.trim()) { showError(subject, 'Please enter a subject.'); invalid.push(subject); }
    if (message.value.trim().length < 10) { showError(message, 'Message must be at least 10 characters.'); invalid.push(message); }

    if (invalid.length) { invalid[0].focus(); return; }

    setLoading(true);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(contactForm)
      });
      if (!response.ok) throw new Error('Server error');
      contactForm.reset();
      contactForm.hidden = true;
      if (success) { success.hidden = false; success.focus(); }
    } catch (err) {
      showError(message, `Couldn't send right now. Please email me directly at ${FALLBACK_EMAIL}.`);
    } finally {
      setLoading(false);
    }
  });

  const again = document.getElementById('send-another');
  if (again) {
    again.addEventListener('click', () => {
      success.hidden = true;
      contactForm.hidden = false;
      contactForm.querySelector('#name').focus();
    });
  }
}

// Run everything for the current page; returns the cleanups for when it leaves.
function initPage(root) {
  initFilters(root);
  initContact(root);
  return [initReveal(root), initShowcase(root)].filter(Boolean);
}
let pageCleanups = initPage(document.getElementById('main') || document);

// ======================== SOFT NAVIGATION ========================
// Clicking a link to another page of the site swaps in just that page's
// <main> (plus title and active nav link) instead of reloading, so the
// music player keeps playing. Anything unusual falls back to a normal load:
// new tabs, downloads, other sites, file:// previews, or a failed fetch.
(function () {
  if (location.protocol === 'file:' || !window.fetch || !window.DOMParser || !history.pushState) return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  history.replaceState({ y: window.scrollY }, '');

  // "about.html", "/about" (Netlify pretty URLs) and "/" all map to one page name.
  const pageOf = (url) => (url.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  // A page of this site: ends in .html, or has no file extension at all.
  const isPage = (url) => { const last = url.pathname.split('/').pop(); return !last.includes('.') || /\.html$/.test(last); };
  let loading = null;
  let shownPage = pageOf(location);

  function setActiveNav(url) {
    const page = pageOf(url);
    document.querySelectorAll('.main-nav a, .mobile-nav a').forEach((a) => {
      if (pageOf(new URL(a.href, location.href)) === page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function scrollToTarget(url, y) {
    const target = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, y || 0);
  }

  async function go(href, push, y) {
    const url = new URL(href, location.href);
    const token = (loading = {});
    try {
      const res = await fetch(url.pathname, { headers: { Accept: 'text/html' } });
      if (!res.ok) throw new Error(res.status);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const next = doc.getElementById('main');
      if (!next) throw new Error('no main');
      if (token !== loading) return; // a newer click won

      if (menuBtn && mobileNav && !mobileNav.hidden) setMenu(false);
      if (push) {
        history.replaceState({ y: window.scrollY }, '');
        history.pushState({ y: 0 }, '', url.href);
      }

      pageCleanups.forEach((fn) => fn());
      const current = document.getElementById('main');
      const fresh = document.importNode(next, true);
      current.replaceWith(fresh);
      document.title = doc.title;
      const desc = doc.querySelector('meta[name="description"]');
      const ownDesc = document.querySelector('meta[name="description"]');
      if (desc && ownDesc) ownDesc.setAttribute('content', desc.getAttribute('content'));
      setActiveNav(url);
      shownPage = pageOf(url);

      pageCleanups = initPage(fresh);
      scrollToTarget(url, y);
      fresh.focus({ preventScroll: true });
      if (!reduceMotion.matches) fresh.classList.add('page-in');
    } catch (err) {
      location.href = url.href; // fall back to a normal page load
    }
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !isPage(url)) return;
    if (pageOf(url) === pageOf(location) && url.hash) return; // same-page anchor: browser handles it
    e.preventDefault();
    if (pageOf(url) === pageOf(location) && !url.hash) { window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' }); return; }
    go(url.href, true);
  });

  window.addEventListener('popstate', (e) => {
    if (pageOf(location) === shownPage) return; // only the #hash changed; the browser scrolls
    go(location.href, false, e.state && e.state.y);
  });
})();
