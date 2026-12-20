(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const hasGsap = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== 'undefined';
  if (hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  /* 1. Pétales de rose & poussière d'or champagne (Canvas 2D fluide) */
  function createAmbientParticles(container, options = {}) {
    if (!container) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'ambient-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.prepend(canvas);

    const ctx = canvas.getContext('2d');
    const isMobile = window.innerWidth < 700;
    const count = isMobile ? (options.mobileCount || 20) : (options.count || 36);
    const palette = options.palette || [
      'rgba(244, 214, 210, 0.52)',
      'rgba(232, 180, 194, 0.45)',
      'rgba(200, 171, 124, 0.62)',
      'rgba(255, 245, 232, 0.5)'
    ];

    let width = 0;
    let height = 0;
    let running = false;
    let rafId = 0;

    function resize() {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const particles = Array.from({ length: count }, (_, i) => {
      const isPetal = i % 3 === 0;
      return {
        isPetal,
        x: Math.random() * 1200,
        y: Math.random() * 800,
        size: isPetal ? 5 + Math.random() * 7 : 1.4 + Math.random() * 2.4,
        speedY: isPetal ? 0.28 + Math.random() * 0.42 : 0.14 + Math.random() * 0.28,
        speedX: (Math.random() - 0.5) * 0.35,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        swayAmp: 0.3 + Math.random() * 0.6,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length],
        alpha: 0.35 + Math.random() * 0.55
      };
    });

    function initPositions() {
      resize();
      particles.forEach((p) => {
        p.x = Math.random() * width;
        p.y = Math.random() * height;
      });
    }

    let frame = 0;
    function draw() {
      if (!running) return;
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(frame * p.swayFreq + p.phase) * p.swayAmp;
        p.angle += p.spin;

        if (p.y > height + 20) {
          p.y = -18;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -18;
        if (p.x < -20) p.x = width + 18;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (p.isPetal) {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const twinkle = 0.55 + 0.45 * Math.sin(frame * 0.05 + p.phase);
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      rafId = requestAnimationFrame(draw);
    }

    initPositions();
    window.addEventListener('resize', resize, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !running) {
            running = true;
            rafId = requestAnimationFrame(draw);
          } else if (!entry.isIntersecting && running) {
            running = false;
            cancelAnimationFrame(rafId);
          }
        });
      }, { threshold: 0.02 });
      io.observe(container);
    } else {
      running = true;
      rafId = requestAnimationFrame(draw);
    }
  }

  createAmbientParticles(document.querySelector('.cover'), { count: 40, mobileCount: 22 });
  createAmbientParticles(document.querySelector('.closing'), {
    count: 26,
    mobileCount: 14,
    palette: [
      'rgba(184, 104, 124, 0.35)',
      'rgba(200, 171, 124, 0.48)',
      'rgba(159, 211, 234, 0.42)'
    ]
  });

  /* 2. Pluie de confettis or & rose lors de la validation RSVP */
  function launchConfetti() {
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#f4d6d2', '#c8ab7c', '#e7a9be', '#9fd3ea', '#fffcf7'];
    const pieces = Array.from({ length: 85 }, () => ({
      x: w * (0.25 + Math.random() * 0.5),
      y: h * 0.45 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 11,
      vy: -5 - Math.random() * 9,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= 0.0085;
        if (p.life > 0 && p.y < h + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive) {
        requestAnimationFrame(tick);
      } else {
        canvas.remove();
      }
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('rsvp:confirmed', () => {
    setTimeout(launchConfetti, 80);
  });

  /* 3. Micro-battement des secondes du compte à rebours */
  const secondsEl = document.getElementById('seconds');
  if (secondsEl && 'MutationObserver' in window) {
    const mo = new MutationObserver(() => {
      secondsEl.classList.remove('tick');
      void secondsEl.offsetWidth;
      secondsEl.classList.add('tick');
    });
    mo.observe(secondsEl, { childList: true, characterData: true, subtree: true });
  }

  /* 4. Effet 3D interactif au survol (desktop uniquement) */
  if (window.matchMedia('(pointer: fine)').matches) {
    const tiltTargets = document.querySelectorAll('.cover-art, .timeline article, .gallery-item');
    tiltTargets.forEach((el) => {
      const maxTilt = el.classList.contains('cover-art') ? 7 : 5;
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* 5. Chorégraphie cinématique GSAP + Rideau d'ouverture */
  if (!hasGsap) {
    // Fallback léger si le CDN GSAP est inaccessible
    if ('IntersectionObserver' in window) {
      const targets = document.querySelectorAll('.invitation, .timeline article, .quote-band, .gallery-item, .dresscode, .location-list article, .practical, .rsvp, .closing');
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      targets.forEach((el) => {
        el.classList.add('reveal');
        io.observe(el);
      });
    }
    return;
  }

  const gsap = window.gsap;

  function playHeroChoreography() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.cover-kicker', { y: 20, opacity: 0, duration: 0.65 })
      .from('.cover h1', { y: 34, opacity: 0, filter: 'blur(8px)', duration: 0.95 }, '-=0.35')
      .from('.cover-date, .cover-city', { y: 18, opacity: 0, stagger: 0.1, duration: 0.65 }, '-=0.55')
      .from('.cover-links > *', { y: 18, opacity: 0, stagger: 0.12, duration: 0.6 }, '-=0.45')
      .from('.frame-back', { scale: 0.9, opacity: 0, rotate: 10, duration: 0.9 }, '-=0.8')
      .from('.mounted-photo', { y: 36, opacity: 0, scale: 0.95, duration: 0.95 }, '-=0.8')
      .from('.camellias', { scale: 0.78, opacity: 0, rotate: -26, duration: 0.9, ease: 'back.out(1.4)' }, '-=0.65');

    // Respiration continue des camélias
    gsap.to('.camellias', {
      y: -8,
      rotation: -9,
      duration: 3.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 1.1
    });
  }

  // Rideau d'ouverture « Faire-part scellé » avec déclenchement musical
  const curtain = document.createElement('div');
  curtain.className = 'intro-curtain';
  curtain.setAttribute('role', 'button');
  curtain.setAttribute('tabindex', '0');
  curtain.setAttribute('aria-label', 'Ouvrir l’invitation avec la musique');
  curtain.innerHTML = '<div class="intro-seal">A<span>&amp;</span>L</div><div class="intro-date">26 · 12 · 2026</div><button type="button" class="intro-open-btn">Ouvrir l’invitation ♪</button>';
  document.body.appendChild(curtain);

  let curtainDismissed = false;
  function dismissCurtain() {
    if (curtainDismissed) return;
    curtainDismissed = true;
    if (typeof window.startWeddingMusic === 'function') {
      window.startWeddingMusic();
    }
    gsap.to(curtain, {
      yPercent: -100,
      opacity: 0.2,
      duration: 0.85,
      ease: 'power4.inOut',
      onComplete: () => curtain.remove()
    });
    playHeroChoreography();
  }

  curtain.addEventListener('click', dismissCurtain);
  curtain.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dismissCurtain();
    }
  });

  const introTl = gsap.timeline();
  introTl
    .from('.intro-seal', { scale: 0.72, opacity: 0, duration: 0.6, ease: 'back.out(1.5)' })
    .from('.intro-date', { y: 12, opacity: 0, letterSpacing: '0.5em', duration: 0.55, ease: 'power2.out' }, '-=0.25')
    .from('.intro-open-btn', { y: 16, opacity: 0, duration: 0.55, ease: 'power2.out' }, '-=0.2')
    .add(() => {
      // Si la musique a déjà démarré automatiquement (navigateur qui autorise l'autoplay), on ouvre tout seul !
      const audioEl = document.getElementById('wedding-music');
      if (audioEl && !audioEl.paused) {
        setTimeout(dismissCurtain, 350);
      }
    });

  if (!hasScrollTrigger) return;

  /* 6. Animations ScrollTrigger sur chaque section */
  // Parallaxe douce sur la couverture
  gsap.to('.mounted-photo', {
    y: -36,
    ease: 'none',
    scrollTrigger: {
      trigger: '.cover',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.6
    }
  });

  // Compte à rebours
  gsap.from('.countdown > div', {
    y: 26,
    opacity: 0,
    scale: 0.92,
    stagger: 0.09,
    duration: 0.7,
    ease: 'back.out(1.4)',
    scrollTrigger: { trigger: '.countdown-section', start: 'top 86%', once: true }
  });

  // Invitation + rotation douce de la fleur
  gsap.to('.letter-flower', {
    rotation: 6,
    y: -12,
    ease: 'none',
    scrollTrigger: { trigger: '.invitation', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
  });

  gsap.from('.invitation > *:not(.letter-flower)', {
    y: 26,
    opacity: 0,
    stagger: 0.1,
    duration: 0.75,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.invitation', start: 'top 80%', once: true }
  });

  // Cartes du programme (cascade 3D)
  gsap.from('.timeline article', {
    y: 44,
    opacity: 0,
    rotateX: 12,
    transformPerspective: 900,
    stagger: 0.14,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.timeline', start: 'top 82%', once: true }
  });

  // Bandeau citation + parallaxe photo
  gsap.from('.quote-band blockquote, .quote-band .eyebrow, .quote-band .quote-foot', {
    y: 30,
    opacity: 0,
    stagger: 0.14,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.quote-band', start: 'top 80%', once: true }
  });

  gsap.fromTo('.quote-band > img',
    { scale: 1.12, yPercent: -4 },
    {
      scale: 1,
      yPercent: 4,
      ease: 'none',
      scrollTrigger: { trigger: '.quote-band', start: 'top bottom', end: 'bottom top', scrub: 0.7 }
    }
  );

  // Galerie photos (dévoilement par rideau clip-path)
  gsap.from('.gallery-item', {
    clipPath: 'inset(14% 0% 14% 0% round 14px)',
    opacity: 0,
    y: 34,
    stagger: 0.14,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.gallery', start: 'top 82%', once: true }
  });

  // Code vestimentaire (rebond élégant)
  gsap.from('.swatches > *', {
    scale: 0.72,
    opacity: 0,
    stagger: 0.15,
    duration: 0.85,
    ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.dresscode', start: 'top 80%', once: true }
  });

  // Lieux
  gsap.from('.location-list article', {
    x: -28,
    opacity: 0,
    stagger: 0.12,
    duration: 0.75,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.location-list', start: 'top 82%', once: true }
  });

  // FAQ
  gsap.from('.faq details', {
    y: 22,
    opacity: 0,
    stagger: 0.08,
    duration: 0.65,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.faq', start: 'top 84%', once: true }
  });

  // RSVP
  gsap.from('.rsvp-copy > *', {
    y: 26,
    opacity: 0,
    stagger: 0.1,
    duration: 0.75,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.rsvp', start: 'top 80%', once: true }
  });

  gsap.from('.rsvp form', {
    y: 40,
    opacity: 0,
    scale: 0.97,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.rsvp form', start: 'top 84%', once: true }
  });

  // Closing
  gsap.from('.closing > *:not(.ambient-canvas)', {
    y: 24,
    opacity: 0,
    stagger: 0.1,
    duration: 0.75,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.closing', start: 'top 82%', once: true }
  });
})();
