document.addEventListener('DOMContentLoaded', () => {

  let lenis;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.3, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }

  const canvas = document.getElementById('three-canvas');
  if (canvas && typeof THREE !== 'undefined') {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.position.z = 4;

    const COUNT = 3500;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const c1 = new THREE.Color('#7f0015');
    const c2 = new THREE.Color('#a8001d');
    const c3 = new THREE.Color('#ffffff');
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 20;
      positions[i3 + 2] = (Math.random() - 0.5) * 20;
      const mix = Math.random();
      const col = mix < 0.55 ? c1 : mix < 0.8 ? c2 : c3;
      colors[i3] = col.r; colors[i3+1] = col.g; colors[i3+2] = col.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.28, sizeAttenuation: true });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener('mousemove', (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 0.6;
    });
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const torusGeo = new THREE.TorusGeometry(5, 0.2, 16, 100);
    const torusMat = new THREE.MeshBasicMaterial({ color: 0x7f0015, transparent: true, opacity: 0.12, wireframe: true });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    torus.rotation.x = Math.PI / 2;
    scene.add(torus);

    const clock = new THREE.Clock();
    function animateThree() {
      requestAnimationFrame(animateThree);
      const elapsed = clock.getElapsedTime();
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      particles.rotation.x = elapsed * 0.04 + mouse.y * 0.3;
      particles.rotation.y = elapsed * 0.06 + mouse.x * 0.3;
      torus.rotation.x = elapsed * 0.1;
      renderer.render(scene, camera);
    }
    animateThree();
  }

  if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    const loader = document.getElementById('loader');
    if (loader) {
      const tl = gsap.timeline();
      tl.to('.loader-bar', { width: '100%', duration: 1.4, ease: 'power2.inOut' })
        .to('#loader', { yPercent: -100, duration: 1, ease: 'power4.inOut', onComplete: initAnimations }, '-=0.1');
    } else {
      initAnimations();
    }
  } else {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
  }

  const navbar = document.getElementById('navbar');
  if (navbar) {
    const setScrolled = (y) => y > 60 ? navbar.classList.add('scrolled') : navbar.classList.remove('scrolled');
    if (lenis) lenis.on('scroll', ({ scroll }) => setScrolled(scroll));
    else window.addEventListener('scroll', () => setScrolled(window.scrollY));
  }

  const cursorOuter = document.querySelector('.cursor-outer');
  const cursorInner = document.querySelector('.cursor-inner');
  if (cursorOuter && cursorInner) {
    let cx = 0, cy = 0, ox = 0, oy = 0;
    window.addEventListener('mousemove', (e) => {
      cx = e.clientX; cy = e.clientY;
      if (typeof gsap !== 'undefined') gsap.to(cursorInner, { x: cx, y: cy, duration: 0.1 });
    });
    function followCursor() {
      ox += (cx - ox) * 0.12; oy += (cy - oy) * 0.12;
      if (typeof gsap !== 'undefined') gsap.set(cursorOuter, { x: ox, y: oy });
      requestAnimationFrame(followCursor);
    }
    followCursor();
    document.querySelectorAll('a, button, .btn, .skill-card, .bento-item, .process-card, .info-card, .project-card').forEach(el => {
      el.addEventListener('mouseenter', () => cursorOuter.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursorOuter.classList.remove('hovering'));
    });
  }

  function initAnimations() {
    if (typeof gsap === 'undefined') return;

    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (document.querySelector('.hero h1')) {
      heroTl
        .from('.badge', { y: 20, opacity: 0, duration: 0.8 })
        .from('.hero h1, .page-hero h1', { y: 40, opacity: 0, duration: 1 }, '-=0.5')
        .from('.hero p, .page-hero p', { y: 30, opacity: 0, duration: 0.8 }, '-=0.7')
        .from('.hero-btns', { y: 20, opacity: 0, duration: 0.7 }, '-=0.6')
        .from('.hero-stats .stat', { y: 20, opacity: 0, stagger: 0.15, duration: 0.7 }, '-=0.4');
    }

    gsap.utils.toArray('.reveal-up').forEach((el, i) => {
      gsap.to(el, {
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        y: 0, opacity: 1, duration: 0.9, delay: (i % 4) * 0.08, ease: 'power3.out'
      });
    });

    gsap.utils.toArray('.section-header').forEach(header => {
      gsap.from(header, { scrollTrigger: { trigger: header, start: 'top 85%' }, y: 35, opacity: 0, duration: 1, ease: 'power3.out' });
    });

    gsap.utils.toArray('.section-glow').forEach(section => {
      ScrollTrigger.create({
        trigger: section, start: 'top 60%', end: 'bottom 40%',
        onEnter: () => section.classList.add('active'),
        onLeave: () => section.classList.remove('active'),
        onEnterBack: () => section.classList.add('active'),
        onLeaveBack: () => section.classList.remove('active')
      });
    });
  }

  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
      if (typeof gsap !== 'undefined') gsap.to(btn, { x, y, duration: 0.4, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      if (typeof gsap !== 'undefined') gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    });
  });

  document.querySelectorAll('.bento-item, .info-card, .process-card').forEach(item => {
    const light = document.createElement('div');
    light.className = 'bento-light';
    item.appendChild(light);
    item.addEventListener('mousemove', (e) => {
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (typeof gsap !== 'undefined') gsap.to(light, { x, y, opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' });
    });
    item.addEventListener('mouseleave', () => {
      if (typeof gsap !== 'undefined') gsap.to(light, { opacity: 0, scale: 0, duration: 0.6 });
    });
  });

  document.querySelectorAll('.stat-num[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const prefix = el.dataset.prefix || '';
    if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
      ScrollTrigger.create({
        trigger: el, start: 'top 85%', once: true,
        onEnter: () => {
          gsap.to({ val: 0 }, {
            val: target, duration: 2, ease: 'power2.out',
            onUpdate: function () { el.textContent = prefix + Math.round(this.targets()[0].val) + (el.dataset.suffix || '+'); }
          });
        }
      });
    } else {
      el.textContent = prefix + target + (el.dataset.suffix || '+');
    }
  });

  const backToTop = document.getElementById('backToTop');
  const chatBot = document.getElementById('chatBot');
  const chatIcon = document.getElementById('chatIcon');
  const chatWindow = document.getElementById('chatWindow');
  const toggleBTT = (y) => backToTop && (y > 500 ? backToTop.classList.add('visible') : backToTop.classList.remove('visible'));
  if (lenis) lenis.on('scroll', ({ scroll }) => toggleBTT(scroll));
  else window.addEventListener('scroll', () => toggleBTT(window.scrollY));
  if (backToTop) backToTop.addEventListener('click', () => { lenis ? lenis.scrollTo(0, { duration: 1.5 }) : window.scrollTo({ top: 0, behavior: 'smooth' }); });
  if (chatIcon && chatWindow) {
    chatIcon.addEventListener('click', () => chatWindow.classList.toggle('active'));
    document.addEventListener('click', (e) => { if (chatBot && !chatBot.contains(e.target)) chatWindow.classList.remove('active'); });
  }

  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.querySelector('.nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = menuBtn.querySelector('i');
      navLinks.classList.contains('active') ? icon.classList.replace('fa-bars','fa-times') : icon.classList.replace('fa-times','fa-bars');
    });
    navLinks.querySelectorAll(':scope > li > a').forEach(link => {
      link.addEventListener('click', (e) => {
        const parentLi = link.closest('.has-dropdown');
        if (parentLi && window.innerWidth <= 992) {
          e.preventDefault();
          parentLi.classList.toggle('open');
          return;
        }
        navLinks.classList.remove('active');
        const icon = menuBtn.querySelector('i');
        if (icon) icon.classList.replace('fa-times','fa-bars');
      });
    });
    navLinks.querySelectorAll('.dropdown-menu a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = menuBtn.querySelector('i');
        if (icon) icon.classList.replace('fa-times','fa-bars');
      });
    });
  }

  // Project filter (projects page)
  const filterChips = document.querySelectorAll('.filter-chip');
  const caseCards = document.querySelectorAll('.case-card');
  if (filterChips.length && caseCards.length) {
    filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        filterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const filter = chip.dataset.filter;
        caseCards.forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  const slider = document.querySelector('.testimonials-slider');
  const prevBtn = document.getElementById('prevReview');
  const nextBtn = document.getElementById('nextReview');
  if (slider && prevBtn && nextBtn) {
    nextBtn.addEventListener('click', () => slider.scrollBy({ left: slider.offsetWidth, behavior: 'smooth' }));
    prevBtn.addEventListener('click', () => slider.scrollBy({ left: -slider.offsetWidth, behavior: 'smooth' }));
  }

  const pSlides = document.querySelectorAll('.portfolio-slide');
  const pPrev = document.getElementById('pfolioPrev');
  const pNext = document.getElementById('pfolioNext');
  let pActiveIndex = Math.floor(pSlides.length / 2);
  function updatePortfolioSlider() {
    pSlides.forEach((slide, index) => {
      const distance = index - pActiveIndex;
      const absDistance = Math.abs(distance);
      let x = distance * 250, z = absDistance * -250, rot = distance * -30;
      let opacity = 1 - (absDistance * 0.4), scale = 1 - (absDistance * 0.15);
      if (absDistance > 2) opacity = 0;
      slide.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg) scale(${scale})`;
      slide.style.opacity = opacity;
      slide.style.zIndex = 100 - absDistance;
      slide.style.pointerEvents = distance === 0 ? 'auto' : 'none';
      distance === 0 ? slide.classList.add('active') : slide.classList.remove('active');
    });
  }
  if (pPrev && pNext) {
    pPrev.addEventListener('click', () => { if (pActiveIndex > 0) { pActiveIndex--; updatePortfolioSlider(); } });
    pNext.addEventListener('click', () => { if (pActiveIndex < pSlides.length - 1) { pActiveIndex++; updatePortfolioSlider(); } });
  }
  if (pSlides.length > 0) updatePortfolioSlider();

  let touchStartX = 0;
  const pTrack = document.querySelector('.portfolio-slider-container');
  if (pTrack) {
    pTrack.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; });
    pTrack.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        if (diff > 0 && pActiveIndex < pSlides.length - 1) { pActiveIndex++; updatePortfolioSlider(); }
        else if (diff < 0 && pActiveIndex > 0) { pActiveIndex--; updatePortfolioSlider(); }
      }
    });
  }

  // Contact form (demo - no backend)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
      setTimeout(() => { btn.innerHTML = original; contactForm.reset(); }, 2500);
    });
  }

});
