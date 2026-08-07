// Data
const projects = [
  {
    label: "Fintech · Mobile",
    title: "Montra — Personal Finance Redesign",
    img: "assets/images/project1.png",
    imgAlt: "Montra app dashboard showing financial overview",
    tags: ["Fintech", "Mobile", "0→1"],
    impact: "Reduced time-to-insight by 58% for 200K+ users by rethinking the dashboard information hierarchy.",
    problem: "Users were abandoning the app within the first week because finding their spending summary required 5+ taps. The original dashboard was designed around data availability, not user mental models.",
    process: 'I conducted 12 moderated interviews with users aged 22–40, shadowing their existing banking habits. Using card sorting and tree-testing, I rebuilt the information architecture around three jobs-to-be-done: "Where did my money go?", "Am I on track this month?", and "What should I do next?".',
    solution: "A redesigned home screen surfacing a glanceable spending ring, a projected month-end balance, and three smart nudges. A unified transaction feed with inline category editing replaced the buried analysis section. Navigation collapsed to four primary tabs.",
    result: 'Time-to-insight dropped 58%. Monthly active retention increased 21 percentage points over 90 days. The design was featured by Apple as a "must-have finance app" in 12 markets.'
  },
  {
    label: "Health · iOS",
    title: "Wellpath — Health Companion App",
    img: "assets/images/project2.png",
    imgAlt: "Wellpath app showing activity tracking with warm amber design",
    tags: ["Health", "iOS", "Design System"],
    impact: "Built a design system from scratch; shipped in 11 weeks. 4.8★ App Store rating at launch.",
    problem: "A Series-A health startup had no design system: three contractors had built three visually inconsistent screens. Engineering was slowed by ad-hoc component requests; PM was fielding design questions daily.",
    process: "I ran a two-week audit cataloguing 214 unique UI components across the codebase. Working with two engineers, I defined a token system (colour, spacing, type) and built 38 core components in Figma with Storybook parity. Weekly design reviews kept stakeholders aligned.",
    solution: "Wellpath Design System v1.0: a full Figma library, a React Native component package, and a living documentation site. Components are WCAG AA-compliant, dark-mode-ready, and include usage guidelines and do/don't pairs.",
    result: "App shipped in 11 weeks (4 weeks ahead of forecast). Engineering component-request tickets dropped 70%. Launch day: 4.8★ on the App Store with over 3,000 ratings in the first month."
  },
  {
    label: "E-commerce · Checkout",
    title: "Kova — E-commerce Checkout Overhaul",
    img: "assets/images/project3.png",
    imgAlt: "Kova app showing streamlined three-step checkout flow",
    tags: ["E-commerce", "Checkout", "A/B Test"],
    impact: "Redesigned 7-step checkout to 3-step; increased conversion 34% in the first 30-day A/B test.",
    problem: "Kova's checkout cart-to-order conversion rate sat at 31% — well below the industry benchmark of 47%. A 7-step flow with redundant address confirmation and mandatory account creation was losing customers at step 3.",
    process: 'Heatmap analysis (Hotjar) revealed 62% of drop-offs at the "Create Account" gate. I workshopped 8 concept flows with the growth team, ran unmoderated usability tests on 40 participants for the top 3 concepts, and presented a clear winner to leadership with confidence intervals.',
    solution: "A 3-step checkout: Cart → Delivery (guest mode default, account creation optional post-purchase) → Payment (Apple/Google Pay first, card form below fold). One-tap re-order for returning users. Zero mandatory fields added versus the original.",
    result: "Conversion increased 34% in the 30-day A/B test. Annual revenue impact estimated at $4.2M. The pattern was subsequently rolled out to two sister brands."
  },
  {
    label: "Gaming · Multiplayer",
    title: "Grid Battle Arena",
    img: "assets/images/tic-tac-toe.png",
    imgAlt: "Grid Battle Arena — Tic Tac Toe game screen with neon interface",
    tags: ["Game Dev", "Firebase", "Web App"],
    impact: "A modern multiplayer Tic Tac Toe game with an interactive neon UI.",
    link: "https://gridbattle-arena.web.app/",
    ctaText: "Play Game",
    fit: "contain"
  }
];


// Build DOM
document.getElementById('copyright').textContent = `© ${new Date().getFullYear()} Nitin Setty. All rights reserved.`;

// Automatic Date, Time and Day clock
(function initClock() {
  const dayEl = document.getElementById('datetime-day');
  const timeEl = document.getElementById('datetime-time');
  const dateEl = document.getElementById('datetime-date');

  if (!dayEl || !timeEl || !dateEl) return;

  function updateClock() {
    const now = new Date();
    
    // Day (e.g. SUNDAY)
    const optionsDay = { weekday: 'long' };
    dayEl.textContent = now.toLocaleDateString('en-US', optionsDay).toUpperCase();
    
    // Time (e.g. 10:20:32 PM)
    timeEl.textContent = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    
    // Date (e.g. JULY 19, 2026)
    const optionsDate = { month: 'long', day: 'numeric', year: 'numeric' };
    dateEl.textContent = now.toLocaleDateString('en-US', optionsDate).toUpperCase();
  }

  updateClock();
  setInterval(updateClock, 1000);
})();

const track = document.getElementById('track');
const dotsWrap = document.getElementById('dots');

let activeCarousel = 0;
let autoTimer = null;

projects.forEach((p, i) => {
  const tagsHtml = p.tags.map(t => `<span class="tag">${t}</span>`).join('');
  const ctaText = p.ctaText || "Read case study";

  const card = document.createElement("article");
  card.className = "card project-card reveal";
  card.dataset.index = i;
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Open ${p.title} case study`);

  card.innerHTML = `
      <div class="project-img-wrap" ${p.fit ? `style="background: var(--surface-solid);"` : ''}>
        <img src="${p.img}" alt="${p.imgAlt}" class="project-img" loading="lazy" ${p.fit ? `style="object-fit: ${p.fit}; padding: 16px;"` : ''}>
      </div>
      <div class="project-body">
        <div class="project-tags">${tagsHtml}</div>
        <h3 class="project-title">${p.title}</h3>
        <p class="project-impact">${p.impact}</p>
        <span class="project-cta">${ctaText} <span class="arrow-icon" aria-hidden="true">→</span></span>
      </div>
  `;

  card.addEventListener('click', () => {
    if (activeCarousel === i) {
      if (p.link) window.open(p.link, '_blank');
      else openModal(i);
    } else {
      goTo(i);
    }
  });

  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (activeCarousel === i) {
        if (p.link) window.open(p.link, '_blank');
        else openModal(i);
      } else {
        goTo(i);
      }
    }
  });

  track.appendChild(card);

  const dot = document.createElement("div");
  dot.className = "dot";
  dot.addEventListener("click", () => goTo(i));
  dotsWrap.appendChild(dot);
});

const cards = [...track.children];
const dotsArr = [...dotsWrap.children];

function renderCarousel() {
  const n = projects.length;
  const isMobile = window.innerWidth < 768;
  const isSmallMobile = window.innerWidth < 480;
  const step = isSmallMobile ? 100 : isMobile ? 150 : 240;

  cards.forEach((card, i) => {
    let offset = i - activeCarousel;
    if (offset > n / 2) offset -= n;
    if (offset < -n / 2) offset += n;

    const abs = Math.abs(offset);

    // 3D Matrix calculations matching the layered perspective stack structure
    const x = offset * step;
    const scale = abs === 0 ? 1 : abs === 1 ? (isMobile ? 0.76 : 0.82) : 0.65;
    const rotate = offset * (isMobile ? -12 : -18);
    const zIndex = abs === 0 ? 3 : abs === 1 ? 2 : 1;
    const opacity = abs === 0 ? 1 : abs === 1 ? 0.65 : 0;

    // Simulating background loss of clarity/focus on distant layered elements
    const filter = abs === 0 ? "none" : "blur(2px) brightness(0.7)";

    card.style.transform = `translateX(${x}px) scale(${scale}) rotateY(${rotate}deg)`;
    card.style.zIndex = zIndex;
    card.style.opacity = opacity;
    card.style.filter = filter;
  });

  // Render the active pill element state inside the slide bar
  dotsArr.forEach((dot, i) => {
    dot.classList.toggle("active", i === activeCarousel);
  });
}

// Re-render carousel on resize to keep it perfectly responsive
window.addEventListener('resize', renderCarousel);

function goTo(i) {
  const n = projects.length;
  activeCarousel = (((i % n) + n) % n);
  renderCarousel();
  resetAutoplay();
}

// Connect SVG button event systems
document.getElementById("prevBtn").addEventListener("click", () => goTo(activeCarousel - 1));
document.getElementById("nextBtn").addEventListener("click", () => goTo(activeCarousel + 1));

// Optional Auto Loop mechanics mimicking component updates
function startAutoplay() {
  autoTimer = setInterval(() => goTo(activeCarousel + 1), 4000);
}

function resetAutoplay() {
  clearInterval(autoTimer);
  startAutoplay();
}

const carouselEl = document.getElementById("carousel");
carouselEl.addEventListener("mouseenter", () => clearInterval(autoTimer));
carouselEl.addEventListener("mouseleave", () => startAutoplay());

// Initialize View Layout
renderCarousel();
startAutoplay();



// (Theme toggle logic removed - Dark Theme only)


// Mobile navigation toggle
const navToggle = document.getElementById('nav-toggle');
const navLinksMenu = document.getElementById('nav-links');

if (navToggle && navLinksMenu) {
  navToggle.addEventListener('click', () => {
    navLinksMenu.classList.toggle('active');
    navToggle.classList.toggle('open');
    const isOpen = navLinksMenu.classList.contains('active');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close menu when a link is clicked (essential for single-page sites)
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinksMenu.classList.remove('active');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Modal
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');

function openModal(index) {
  const p = projects[index];
  modalBody.innerHTML = `
    <p class="modal-label">${p.label}</p>
    <h2 class="modal-title" id="modal-title">${p.title}</h2>
    <img src="${p.img}" alt="${p.imgAlt}" class="modal-img" loading="lazy" ${p.fit ? `style="object-fit: ${p.fit}; background: var(--surface-solid); padding: 24px;"` : ''}>
    <div class="case-section"><h3>🔍 Problem</h3><p>${p.problem}</p></div>
    <div class="case-section"><h3>⚙️ Process</h3><p>${p.process}</p></div>
    <div class="case-section"><h3>✅ Solution</h3><p>${p.solution}</p></div>
    <div class="case-section"><h3>📈 Result</h3><p>${p.result}</p></div>
  `;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modalClose.focus();
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// Document event listeners for cards are handled in the main loop above.

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
});

// Scroll reveal & Nav highlighting
const observerOptions = { threshold: 0.12, rootMargin: "0px 0px -40px 0px" };
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const sections = document.querySelectorAll('section[id]');
const navHighlightLinks = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navHighlightLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    }
  });
}, { threshold: 0.5 });

sections.forEach(s => navObserver.observe(s));

// Liquid Glass Initialisation
if (typeof liquidGlass === 'function') {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 1024px)').matches;

  const heroCard = document.getElementById('hero-card');
  if (heroCard && !isMobile && !reducedMotion) {
    liquidGlass(heroCard, {
      scale: -90, chroma: 5, border: 0.06, mapBlur: 14, blur: 3, saturate: 1.6, fallbackBlur: 20
    });

    let rect = heroCard.getBoundingClientRect();
    const updateRect = () => { rect = heroCard.getBoundingClientRect(); };
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, { passive: true });

    let mouseX = 0, mouseY = 0;
    let updateScheduled = false;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!updateScheduled) {
        updateScheduled = true;
        requestAnimationFrame(() => {
          if (rect.width > 0 && rect.height > 0) {
            heroCard.style.setProperty('--gx', (((mouseX - rect.left) / rect.width) * 100).toFixed(1) + '%');
            heroCard.style.setProperty('--gy', (((mouseY - rect.top) / rect.height) * 100).toFixed(1) + '%');
          }
          updateScheduled = false;
        });
      }
    });
  }

  const mainNav = document.getElementById('main-nav');
  if (mainNav && !reducedMotion) {
    liquidGlass(mainNav, {
      scale: -60, chroma: 3, blur: 2, saturate: 1.4, fallbackBlur: 16
    });
  }

  const datetimeCard = document.getElementById('datetime-card');
  if (datetimeCard && !reducedMotion) {
    liquidGlass(datetimeCard, {
      scale: -60, chroma: 3, blur: 2, saturate: 1.4, fallbackBlur: 16
    });
  }

  const contactFormWrap = document.getElementById('contact-form-wrap');
  if (contactFormWrap && !reducedMotion) {
    liquidGlass(contactFormWrap, {
      scale: -40, chroma: 3, blur: 4, saturate: 1.4, fallbackBlur: 20
    });
  }
}

// Prevent inspect key and show source shortcuts (protection)
document.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  // F12 key (Code 123)
  if (e.keyCode === 123) {
    e.preventDefault();
    return false;
  }
  // Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C
  if (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67)) {
    e.preventDefault();
    return false;
  }
  // Ctrl+U (View Source)
  if (e.ctrlKey && e.keyCode === 85) {
    e.preventDefault();
    return false;
  }
  // Ctrl+S (Save Page)
  if (e.ctrlKey && e.keyCode === 83) {
    e.preventDefault();
    return false;
  }
});

// Contact Form Handling
const card = document.getElementById('card');
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('form-status');
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

var cachedGeo = null;

function fetchWithTimeout(url, ms) {
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, ms);
  return fetch(url, { signal: controller.signal }).finally(function () {
    clearTimeout(timer);
  });
}

function resolveGeoFromResponse(locResponse) {
  if (!locResponse.ok) {
    return { location: 'Location Unavailable', ip: 'IP Unavailable' };
  }
  return locResponse.json().then(function (locData) {
    return {
      location: (locData.city || 'Unknown City') + ', ' + (locData.country || 'Unknown Country'),
      ip: locData.ip || 'Unknown IP'
    };
  });
}

function prefetchGeo() {
  fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3000)
    .then(resolveGeoFromResponse)
    .catch(function () {
      return { location: 'Location Unavailable', ip: 'IP Unavailable' };
    })
    .then(function (geo) {
      cachedGeo = geo;
    });
}

function getGeoData() {
  if (cachedGeo) return Promise.resolve(cachedGeo);
  return fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 1500)
    .then(resolveGeoFromResponse)
    .catch(function () {
      return { location: 'Location Unavailable', ip: 'IP Unavailable' };
    })
    .then(function (geo) {
      cachedGeo = geo;
      return geo;
    });
}

prefetchGeo();

if (card) {
  let rect = card.getBoundingClientRect();
  const updateCardRect = () => { rect = card.getBoundingClientRect(); };
  window.addEventListener('resize', updateCardRect);
  window.addEventListener('scroll', updateCardRect, { passive: true });

  let pointerX = 0, pointerY = 0;
  let pointerUpdateScheduled = false;

  card.addEventListener('pointermove', function (e) {
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (!pointerUpdateScheduled) {
      pointerUpdateScheduled = true;
      requestAnimationFrame(() => {
        if (rect.width > 0 && rect.height > 0) {
          var mx = (((pointerX - rect.left) / rect.width) * 100).toFixed(1);
          var my = (((pointerY - rect.top) / rect.height) * 100).toFixed(1);
          card.style.setProperty('--mx', mx + '%');
          card.style.setProperty('--my', my + '%');
        }
          pointerUpdateScheduled = false;
      });
    }
  });
}

function setError(field, message) {
  var input = document.getElementById(field);
  var error = document.getElementById(field + 'Error');
  if (input) {
    input.classList.toggle('invalid', Boolean(message));
    if (field === 'role') {
      var trigger = document.getElementById('role-trigger');
      if (trigger) trigger.classList.toggle('invalid', Boolean(message));
    }
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', field + 'Error');
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }
  if (error) error.textContent = message || '';
}

function validate() {
  var name = document.getElementById('name').value.trim();
  var email = document.getElementById('email').value.trim();
  var role = document.getElementById('role').value;
  var message = document.getElementById('message').value.trim();
  var valid = true;

  if (!name) { setError('name', 'Please enter your name.'); valid = false; }
  else { setError('name', ''); }

  if (!email) { setError('email', 'Please enter your email.'); valid = false; }
  else if (!emailPattern.test(email)) { setError('email', "That email doesn't look right."); valid = false; }
  else { setError('email', ''); }

  if (!role) { setError('role', 'Please select your role.'); valid = false; }
  else { setError('role', ''); }

  if (!message) { setError('message', 'Add a short message.'); valid = false; }
  else { setError('message', ''); }

  return valid;
}

var suppressFormUiReset = false;

function resetButton() {
  if (submitBtn) {
    var btnLabel = submitBtn.querySelector('.btn-label');
    var btnIcon = submitBtn.querySelector('.btn-icon');
    submitBtn.classList.remove('sent', 'error', 'loading');
    submitBtn.disabled = false;
    submitBtn.style.background = '';
    if (btnLabel) btnLabel.textContent = 'Send Message';
    if (btnIcon) btnIcon.style.display = '';
  }
  if (formStatus) {
    formStatus.textContent = '';
    formStatus.className = '';
  }
}

function clearFormFields() {
  suppressFormUiReset = true;
  ['name', 'email', 'role', 'message'].forEach(function (f) {
    var el = document.getElementById(f);
    if (el) {
      if (el.tagName === 'SELECT') {
        el.selectedIndex = 0;
        const triggerLabel = document.getElementById('role-trigger-label');
        const trigger = document.getElementById('role-trigger');
        if (triggerLabel) triggerLabel.textContent = 'Select one';
        if (trigger) {
          trigger.style.color = 'rgba(255,255,255,0.4)';
          trigger.classList.remove('invalid');
        }
        document.querySelectorAll('#role-listbox .gt-option').forEach(opt => {
          opt.setAttribute('aria-selected', 'false');
          opt.classList.remove('active');
        });
        const container = document.getElementById('role-dropdown-container');
        if (container) {
          container.classList.remove('dropdown-active-spacing');
          container.style.display = 'none';
        }
      }
      else el.value = '';
    }
    setError(f, '');
  });
  suppressFormUiReset = false;
}

function showSent(statusMessage) {
  if (typeof window.playSuccessChime === 'function') {
    window.playSuccessChime();
  }

  if (submitBtn) {
    var btnLabel = submitBtn.querySelector('.btn-label');
    var btnIcon = submitBtn.querySelector('.btn-icon');
    submitBtn.classList.remove('loading', 'error');
    submitBtn.classList.add('sent');
    submitBtn.disabled = true;
    submitBtn.style.background = '#22C55E';
    if (btnLabel) btnLabel.textContent = '✓ Message Sent Successfully';
    if (btnIcon) btnIcon.style.display = 'none';
  }
  if (formStatus) {
    formStatus.textContent = "🚀 Message sent successfully! I'll catch up with you soon";
    formStatus.className = "success-msg";
  }

  // Visual success screen toggle
  const formContent = document.getElementById('form-content');
  const successContent = document.getElementById('success-content');
  if (formContent && successContent) {
    formContent.style.display = 'none';
    successContent.style.display = 'block';
    if (card) {
      card.classList.add('success-active');
    }
    
    // Split name to display first name
    const nameVal = document.getElementById('name').value.trim();
    const firstName = nameVal ? `, ${nameVal.split(' ')[0]}` : '';
    document.getElementById('success-message-text').textContent = `Thanks${firstName} — I'll get back to you soon.`;
  }
}

function showError(msg) {
  if (submitBtn) {
    var btnLabel = submitBtn.querySelector('.btn-label');
    var btnIcon = submitBtn.querySelector('.btn-icon');
    submitBtn.classList.remove('loading', 'sent');
    submitBtn.classList.add('error');
    submitBtn.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Something went wrong. Please try again.';
    if (btnIcon) btnIcon.style.display = 'none';
  }
  if (formStatus) {
    formStatus.textContent = msg || 'Error sending message. Please try again.';
    formStatus.className = 'error-msg';
  }
}

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (submitBtn) {
      var btnLabel = submitBtn.querySelector('.btn-label');
      submitBtn.disabled = true;
      submitBtn.classList.add('loading');
      if (btnLabel) btnLabel.textContent = 'Sending...';
    }
    if (formStatus) {
      formStatus.textContent = '';
      formStatus.className = '';
    }

    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData.entries());

    var geo = cachedGeo || { location: 'Location Unavailable', ip: 'IP Unavailable' };
    data.location = geo.location;
    data.ip = geo.ip;

    try {
      const response = await fetch('https://nitin-portfolio-contact.settynitin123.workers.dev', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      let result = {};
      try {
        const text = await response.text();
        if (text) result = JSON.parse(text);
      } catch (jsonErr) {
        result = { success: response.ok };
      }

      if (response.ok && (result.success === true || result.success === undefined)) {
        showSent(result.message);
        clearFormFields();
      } else {
        throw new Error(result.error || 'Failed to send message.');
      }
    } catch (error) {
      showError(error.message || 'Network error. Please try again.');
      setTimeout(() => {
        resetButton();
      }, 4000);
    }
  });

  // Clear field errors dynamically when the user starts typing/editing
  ['name', 'email', 'role', 'message'].forEach(function (f) {
    var el = document.getElementById(f);
    if (el) {
      el.addEventListener('input', function () {
        setError(f, '');
        if (!suppressFormUiReset && submitBtn && submitBtn.classList.contains('sent')) resetButton();
      });
      el.addEventListener('change', function () {
        setError(f, '');
        if (!suppressFormUiReset && submitBtn && submitBtn.classList.contains('sent')) resetButton();
      });
    }
  });

  contactForm.addEventListener('reset', function () {
    ['name', 'email', 'role', 'message'].forEach(function (f) { setError(f, ''); });
    const roleSelect = document.getElementById('role');
    if (roleSelect) roleSelect.selectedIndex = 0;
    if (!suppressFormUiReset) resetButton();
  });
}

// =========================================================
// CUSTOM DROPDOWN LISTBOX CONTROLLER
// =========================================================
(function() {
  const trigger = document.getElementById('role-trigger');
  const container = document.getElementById('role-dropdown-container');
  const listbox = document.getElementById('role-listbox');
  const wrap = document.getElementById('role-dropdown-wrap');
  const hiddenSelect = document.getElementById('role');
  const chevron = document.querySelector('.gt-chevron');
  const options = Array.from(document.querySelectorAll('#role-listbox .gt-option'));

  if (!trigger || !container || !listbox || !hiddenSelect) return;

  let activeIndex = -1;

  function toggleDropdown(open) {
    const isCurrentlyOpen = container.classList.contains('dropdown-active-spacing');
    const shouldOpen = open !== undefined ? open : !isCurrentlyOpen;

    if (shouldOpen) {
      container.style.display = 'block';
      container.offsetHeight; // Force reflow
      container.classList.add('dropdown-active-spacing');
      trigger.setAttribute('aria-expanded', 'true');
      if (chevron) chevron.style.transform = 'rotate(180deg)';
      
      const val = hiddenSelect.value;
      activeIndex = options.findIndex(opt => opt.getAttribute('data-value') === val);
      if (activeIndex === -1) activeIndex = 0;
      
      highlightOption(activeIndex);
      listbox.focus();
    } else {
      container.classList.remove('dropdown-active-spacing');
      trigger.setAttribute('aria-expanded', 'false');
      if (chevron) chevron.style.transform = 'rotate(0deg)';
      activeIndex = -1;
      
      setTimeout(() => {
        if (!container.classList.contains('dropdown-active-spacing')) {
          container.style.display = 'none';
        }
      }, 300);
    }
  }

  function highlightOption(index) {
    options.forEach((opt, idx) => {
      const active = idx === index;
      opt.classList.toggle('active', active);
      if (active) {
        opt.focus();
        listbox.setAttribute('aria-activedescendant', opt.id || `opt-${idx}`);
      }
    });
  }

  function selectOption(index) {
    if (index < 0 || index >= options.length) return;
    const opt = options[index];
    const val = opt.getAttribute('data-value');
    
    hiddenSelect.value = val;
    
    // Dispatch change event to trigger validation and UI updates
    hiddenSelect.dispatchEvent(new Event('change'));
    hiddenSelect.dispatchEvent(new Event('input'));
    
    const triggerLabel = document.getElementById('role-trigger-label');
    if (triggerLabel) triggerLabel.textContent = val;
    trigger.style.color = '#fff';
    
    options.forEach((o, idx) => {
      o.setAttribute('aria-selected', idx === index ? 'true' : 'false');
    });

    toggleDropdown(false);
    trigger.focus();
  }

  trigger.addEventListener('click', () => {
    toggleDropdown();
  });

  trigger.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      toggleDropdown(true);
    }
  });

  listbox.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = Math.min(activeIndex + 1, options.length - 1);
      highlightOption(activeIndex);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
      highlightOption(activeIndex);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectOption(activeIndex);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      toggleDropdown(false);
      trigger.focus();
    } else if (e.key === 'Tab') {
      toggleDropdown(false);
    }
  });

  // Mouse selection on items
  options.forEach((opt, idx) => {
    opt.addEventListener('mouseenter', () => {
      activeIndex = idx;
      highlightOption(activeIndex);
    });
    opt.addEventListener('click', () => {
      selectOption(idx);
    });
  });

  // Click outside to close
  document.addEventListener('mousedown', (e) => {
    if (wrap && !wrap.contains(e.target)) {
      toggleDropdown(false);
    }
  });
})();

// Send another message button handler
const sendAnotherBtn = document.getElementById('sendAnotherBtn');
if (sendAnotherBtn) {
  sendAnotherBtn.addEventListener('click', () => {
    const successContent = document.getElementById('success-content');
    const formContent = document.getElementById('form-content');
    if (successContent && formContent) {
      successContent.style.display = 'none';
      formContent.style.display = 'block';
      if (card) {
        card.classList.remove('success-active');
      }
      
      // Reset form and UI
      clearFormFields();
      resetButton();
    }
  });
}

// SplitText animation for Hero Name
(function initHeroNameAnimation() {
  const heroName = document.querySelector('.hero-name');
  if (!heroName) return;

  const contents = Array.from(heroName.childNodes);
  heroName.innerHTML = ''; // Clear original content

  let charIndex = 0;
  const charDelay = 0.13; // 130ms stagger
  const duration = 2.0; // 2s duration

  contents.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      const words = text.split(/(\s+)/); // Keep spaces
      words.forEach((word) => {
        if (word.trim() === '') {
          // Just spaces
          heroName.appendChild(document.createTextNode(word));
        } else {
          // Word with characters
          const wordSpan = document.createElement('span');
          wordSpan.className = 'split-word';
          
          for (let char of word) {
            const charSpan = document.createElement('span');
            charSpan.className = 'split-char';
            charSpan.textContent = char;
            charSpan.style.animationDelay = `${charIndex * charDelay}s`;
            charSpan.style.animationDuration = `${duration}s`;
            wordSpan.appendChild(charSpan);
            charIndex++;
          }
          heroName.appendChild(wordSpan);
        }
      });
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM') {
      const em = document.createElement('em');
      const text = node.textContent;
      const wordSpan = document.createElement('span');
      wordSpan.className = 'split-word';
      
      for (let char of text) {
        const charSpan = document.createElement('span');
        charSpan.className = 'split-char';
        charSpan.textContent = char;
        charSpan.style.animationDelay = `${charIndex * charDelay}s`;
        charSpan.style.animationDuration = `${duration}s`;
        wordSpan.appendChild(charSpan);
        charIndex++;
      }
      em.appendChild(wordSpan);
      heroName.appendChild(em);
    }
  });
})();