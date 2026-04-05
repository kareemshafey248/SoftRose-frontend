/* ============================================================
   SOFT ROSE — MAIN JS: Animations, Interactions, Motion Magic
   ============================================================ */

(function () {
  'use strict';

  /* ---------- PRELOADER ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('done');
      document.body.style.cursor = 'none';
      initCounters();
    }, 2200);
  });

  /* ---------- CUSTOM CURSOR ---------- */
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Smooth follower
  (function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  })();

  // Hover effect on interactive elements
  document.querySelectorAll('a, button, .product-card, .cat-card, .filter-btn').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor--hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor--hover'));
  });

  /* ---------- NAVIGATION ---------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
    highlightNavLink();
  });

  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  function highlightNavLink() {
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
    });
    document.querySelectorAll('.nav__link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-section') === current);
    });
  }

  /* ---------- HERO CANVAS PARTICLES ---------- */
  const canvas  = document.getElementById('heroCanvas');
  const ctx     = canvas.getContext('2d');
  let particles = [];
  let W, H;

  function resizeCanvas() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.r  = Math.random() * 2 + 0.5;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.color = Math.random() > 0.5 ? '212, 117, 138' : '201, 169, 110';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particles
  for (let i = 0; i < 120; i++) particles.push(new Particle());

  // Draw connecting lines between nearby particles
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(212, 117, 138, ${0.08 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  // Mouse interaction with particles
  let mx = W / 2, my = H / 2;
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mx = e.clientX - rect.left;
    my = e.clientY - rect.top;
  });

  function animateParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      // Repel from mouse
      const dx = p.x - mx;
      const dy = p.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 80) {
        p.vx += (dx / dist) * 0.3;
        p.vy += (dy / dist) * 0.3;
        // Dampen
        p.vx *= 0.95;
        p.vy *= 0.95;
      }
      p.update();
      p.draw();
    });
    drawConnections();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  /* ---------- SCROLL REVEAL ---------- */
  const reveals = document.querySelectorAll('.reveal-up');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger delay based on siblings
        const siblings = entry.target.parentElement.querySelectorAll('.reveal-up');
        let idx = 0;
        siblings.forEach((el, j) => { if (el === entry.target) idx = j; });
        entry.target.style.transitionDelay = (idx * 0.1) + 's';
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  reveals.forEach(el => revealObs.observe(el));

  /* ---------- COUNTER ANIMATION ---------- */
  function initCounters() {
    document.querySelectorAll('.hero__stat-num').forEach(el => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      let current  = 0;
      const step   = target / 60;
      const timer  = setInterval(() => {
        current += step;
        if (current >= target) { current = target; clearInterval(timer); }
        el.textContent = Math.floor(current);
      }, 25);
    });
  }

  /* ---------- PRODUCT FILTER ---------- */
  const filterBtns    = document.querySelectorAll('.filter-btn');
  const productCards  = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      productCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeInUp 0.4s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Inject keyframe for filter animation
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(styleSheet);

  /* ---------- PRODUCT MODAL ---------- */
  const modalOverlay  = document.getElementById('modalOverlay');
  const modalClose    = document.getElementById('modalClose');
  const modalImg      = document.getElementById('modalImg');
  const modalCat      = document.getElementById('modalCat');
  const modalTitle    = document.getElementById('modalTitle');
  const modalDesc     = document.getElementById('modalDesc');
  const modalFeatures = document.getElementById('modalFeatures');

  document.querySelectorAll('.product-card__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const img      = card.querySelector('.product-card__img');
      const cat      = card.querySelector('.product-card__cat');
      const name     = card.querySelector('.product-card__name');
      const desc     = card.querySelector('.product-card__desc');
      const features = card.querySelectorAll('.product-card__features span');

      modalImg.src        = img ? img.src : '';
      modalImg.alt        = img ? img.alt : '';
      modalCat.textContent  = cat  ? cat.textContent  : '';
      modalTitle.innerHTML  = name ? name.innerHTML    : '';
      modalDesc.textContent = desc ? desc.textContent  : '';
      modalFeatures.innerHTML = '';
      features.forEach(f => {
        const span = document.createElement('span');
        span.textContent = f.textContent;
        modalFeatures.appendChild(span);
      });

      modalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* ---------- CATEGORY FILTER SHORTCUT ---------- */
  document.querySelectorAll('.cat-card').forEach(card => {
    card.addEventListener('click', () => {
      const filter = card.getAttribute('data-filter');
      document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        const btn = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
        if (btn) btn.click();
      }, 600);
    });
  });

  /* ---------- CONTACT FORM ---------- */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('formSubmit');
    submitBtn.innerHTML = '<span>Sending...</span>';
    submitBtn.disabled = true;
    setTimeout(() => {
      formSuccess.classList.add('show');
      contactForm.reset();
      submitBtn.innerHTML = '<span>Send Inquiry</span><svg viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" stroke-width="1.5"/></svg>';
      submitBtn.disabled = false;
    }, 1500);
  });

  /* ---------- SMOOTH SCROLL FOR ANCHOR LINKS ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ---------- TICKER PAUSE ON HOVER ---------- */
  const tickerTrack = document.querySelector('.ticker__track');
  tickerTrack.addEventListener('mouseenter', () => {
    tickerTrack.style.animationPlayState = 'paused';
  });
  tickerTrack.addEventListener('mouseleave', () => {
    tickerTrack.style.animationPlayState = 'running';
  });

  /* ---------- PARALLAX ON HERO ---------- */
  const heroContent = document.querySelector('.hero__content');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${scrollY * 0.3}px)`;
      heroContent.style.opacity   = 1 - scrollY / (window.innerHeight * 0.8);
    }
  });

  /* ---------- PRODUCT CARD 3D TILT ---------- */
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `translateY(-8px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });
  });

  /* ---------- ABOUT RINGS MOUSE PARALLAX ---------- */
  const ringsEl = document.querySelector('.about__rings');
  if (ringsEl) {
    document.addEventListener('mousemove', (e) => {
      const dx = (e.clientX / window.innerWidth  - 0.5) * 20;
      const dy = (e.clientY / window.innerHeight - 0.5) * 20;
      ringsEl.style.transform = `translate(${dx}px, ${dy}px)`;
    });
  }

  /* ---------- STAGGER PRODUCT CARDS ---------- */
  productCards.forEach((card, i) => {
    card.style.transitionDelay = (i * 0.05) + 's';
  });

})();
