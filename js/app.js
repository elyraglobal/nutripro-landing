/* ════════════════════════════════════════
   nutripro — app.js
   Lenis · GSAP · Custom Cursor · 3D · Pinned
════════════════════════════════════════ */

const q  = s => document.querySelector(s);
const qa = s => [...document.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger);

/* ── LENIS SMOOTH SCROLL ───────────────── */
let lenis;
try {
    lenis = new Lenis({
        duration: 1.25,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
} catch(e) { console.log('Lenis unavailable, using native scroll'); }

/* ── PRELOADER ─────────────────────────── */
(function initPreloader() {
    const pl    = q('#preloader');
    const logo  = q('.pl-logo');
    const bar   = q('.pl-bar');
    const cap   = q('.pl-caption');

    const tl = gsap.timeline({
        onComplete: () => {
            gsap.to(pl, {
                yPercent: -100,
                duration: .9,
                ease: 'power4.inOut',
                onComplete: () => { pl.style.display = 'none'; startHeroAnim(); }
            });
        }
    });

    tl.to(logo, { opacity: 1, y: 0, duration: .8, ease: 'power3.out' }, .3)
      .to(cap,  { opacity: 1, duration: .5 }, .8)
      .to({}, { duration: .1,
        onUpdate() {
            const p = tl.progress();
            if (bar) bar.style.width = (p * 100) + '%';
        }
      }, 0)
      .to({}, { duration: .8 });  /* hold */
})();

/* ── HERO ANIMATION (triggered after preloader) ── */
function startHeroAnim() {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero-eyebrow',{ opacity:1, y:0, duration:.9 })
      .to('.h1-w1',{ opacity:1, y:'0%', duration:1 }, '-=.5')
      .to('.h1-w2',{ opacity:1, y:'0%', duration:1 }, '-=.8')
      .to('.h1-w3',{ opacity:1, y:'0%', duration:1.1 }, '-=.85')
      .to('.h1-w4',{ opacity:1, y:'0%', duration:1 }, '-=.85')
      .to('.hero-sub',  { opacity:1, y:0, duration:.8 }, '-=.5')
      .to('.hero-btns', { opacity:1, y:0, duration:.7 }, '-=.5');

    /* brand bar items */
    gsap.to('.bb-item', {
        opacity:1, y:0,
        stagger:.12,
        duration:.7,
        ease:'power3.out',
        delay:.4
    });
}

/* ── CUSTOM CURSOR ─────────────────────── */
(function initCursor() {
    const dot  = q('#cursorDot');
    const ring = q('#cursorRing');
    if (!dot || !ring) return;

    let mx = window.innerWidth/2, my = window.innerHeight/2;
    let rx = mx, ry = my;

    document.addEventListener('mousemove', e => {
        mx = e.clientX; my = e.clientY;
        gsap.to(dot, { x:mx, y:my, duration:.1, ease:'none' });
    });

    /* ring follows with lag */
    gsap.ticker.add(() => {
        rx += (mx - rx) * .12;
        ry += (my - ry) * .12;
        gsap.set(ring, { x: rx, y: ry });
    });

    /* hover on interactive elements */
    const hoverEls = qa('a, button, .gal-item, .fg-card, .testi-card, .pdot');
    hoverEls.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
})();

/* ── NAV SCROLL PROGRESS ───────────────── */
(function initNavProgress() {
    const bar = q('#navProgress');
    const nav = q('.nav');
    if (!bar || !nav) return;

    ScrollTrigger.create({
        onUpdate(self) {
            bar.style.width = (self.progress * 100) + '%';
            if (self.progress > .03) nav.classList.add('scrolled');
            else nav.classList.remove('scrolled');
        }
    });
})();

/* ── SCROLL-TO BUTTONS ─────────────────── */
q('#heroScroll')?.addEventListener('click', () => {
    q('#pin-features')?.scrollIntoView({ behavior:'smooth' });
});
q('.nav-cta')?.addEventListener('click', () => {
    q('#cta')?.scrollIntoView({ behavior:'smooth' });
});

/* ── PINNED PRODUCT SECTION ────────────── */
(function initPinned() {
    const panels  = qa('.pin-panel');
    const dots    = qa('.pdot');
    const pinImg  = q('#pinImg');
    const pinGlow = q('#pinGlow');

    const glowColors = [
        'rgba(201,169,110,.22)',
        'rgba(232,200,122,.20)',
        'rgba(180,220,150,.15)',
        'rgba(150,200,255,.12)'
    ];

    function setActive(n) {
        panels.forEach((p, i) => {
            p.classList.toggle('active', i === n);
        });
        dots.forEach((d, i) => {
            d.classList.toggle('active', i === n);
        });

        if (pinGlow) {
            pinGlow.style.background =
                `radial-gradient(circle, ${glowColors[n]} 0%, transparent 65%)`;
        }

        /* tilt product image per panel */
        if (pinImg) {
            const tilts = [0, -6, 6, 0];
            gsap.to(pinImg, {
                rotateY: tilts[n],
                duration: .9,
                ease: 'power3.out',
                transformPerspective: 900
            });
        }
    }

    /* activate first panel */
    setActive(0);

    /* ScrollTrigger per panel */
    panels.forEach((panel, i) => {
        ScrollTrigger.create({
            trigger: panel,
            start: 'top center',
            end: 'bottom center',
            onEnter:     () => setActive(i),
            onEnterBack: () => setActive(i)
        });
    });

    /* dot clicks */
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            panels[i]?.scrollIntoView({ behavior:'smooth', block:'center' });
        });
    });

    /* 3D mouse parallax on pin product */
    const wrap = q('#pinLeft');
    if (wrap && pinImg) {
        wrap.addEventListener('mousemove', e => {
            const r = wrap.getBoundingClientRect();
            const dx = (e.clientX - r.left - r.width/2)  / (r.width/2);
            const dy = (e.clientY - r.top  - r.height/2) / (r.height/2);
            gsap.to(pinImg, {
                rotateX: -dy * 8,
                rotateY:  dx * 12,
                scale: 1.03,
                duration: .4,
                ease: 'power2.out',
                transformPerspective: 900,
                transformOrigin: 'center center',
                overwrite: 'auto'
            });
        });
        wrap.addEventListener('mouseleave', () => {
            gsap.to(pinImg, {
                rotateX: 0, rotateY: 0, scale: 1,
                duration: 1.1,
                ease: 'elastic.out(1,.65)',
                transformPerspective: 900,
                overwrite: 'auto'
            });
        });
    }
})();

/* ── HERO VIDEO PARALLAX ───────────────── */
gsap.to('.hero-video', {
    yPercent: 18,
    ease: 'none',
    scrollTrigger: { trigger:'.hero', start:'top top', end:'bottom top', scrub:true }
});

/* ── POWER COUNTER ─────────────────────── */
ScrollTrigger.create({
    trigger: '.power-section',
    start: 'top 70%',
    once: true,
    onEnter() {
        const el = q('#powerNum');
        if (!el) return;
        const obj = { v: 0 };
        gsap.to('.power-num',  { opacity:1, duration:.6, ease:'power2.out' });
        gsap.to('.power-label',{ opacity:1, y:0, duration:.8, ease:'power3.out', delay:.3 });
        gsap.to('.power-desc', { opacity:1, y:0, duration:.8, ease:'power3.out', delay:.5 });
        gsap.to(obj, {
            v: 500, duration: 2.4, ease:'power2.out',
            onUpdate() { el.textContent = Math.round(obj.v); }
        });
    }
});

/* ── FEATURES ──────────────────────────── */
gsap.to('.features-h2', {
    opacity:1, y:0, duration:1, ease:'power3.out',
    scrollTrigger: { trigger:'.features-h2', start:'top 82%', once:true }
});

gsap.to('.fg-card', {
    opacity:1, y:0,
    stagger:.09, duration:.75, ease:'power3.out',
    scrollTrigger: { trigger:'.features-grid', start:'top 80%', once:true }
});

/* ── GALLERY ───────────────────────────── */
gsap.to('.gallery-h2', {
    opacity:1, y:0, duration:1, ease:'power3.out',
    scrollTrigger: { trigger:'.gallery-h2', start:'top 82%', once:true }
});

gsap.to('.gal-item', {
    opacity:1, scale:1,
    stagger:.12, duration:.9, ease:'power3.out',
    scrollTrigger: { trigger:'.gallery-grid', start:'top 80%', once:true }
});

/* parallax within each gallery image */
qa('.gal-item').forEach(item => {
    const img = item.querySelector('.gal-img');
    if (!img) return;
    gsap.fromTo(img,
        { yPercent: -8 },
        { yPercent: 8, ease:'none',
          scrollTrigger: { trigger:item, start:'top bottom', end:'bottom top', scrub:true }
        }
    );
});

/* ── TESTIMONIALS ──────────────────────── */
gsap.to('.testi-h2', {
    opacity:1, y:0, duration:1, ease:'power3.out',
    scrollTrigger: { trigger:'.testi-h2', start:'top 82%', once:true }
});
gsap.to('.testi-card', {
    opacity:1, y:0,
    stagger:.15, duration:.85, ease:'power3.out',
    scrollTrigger: { trigger:'.testi-grid', start:'top 80%', once:true }
});

/* ── IN THE BOX ────────────────────────── */
gsap.to('.inbox-h2', {
    opacity:1, y:0, duration:1, ease:'power3.out',
    scrollTrigger: { trigger:'.inbox-h2', start:'top 82%', once:true }
});
gsap.to('.ib-item', {
    opacity:1, y:0,
    stagger:.12, duration:.9, ease:'power3.out',
    scrollTrigger: { trigger:'.inbox-grid', start:'top 80%', once:true }
});

/* ── CTA ───────────────────────────────── */
gsap.to('.cta-inner', {
    opacity:1, y:0, duration:1.2, ease:'power3.out',
    scrollTrigger: { trigger:'.cta-section', start:'top 75%', once:true }
});

/* ── SECTION TAGS ──────────────────────── */
qa('.section-tag').forEach(el => {
    gsap.fromTo(el,
        { opacity:0, x:-18 },
        { opacity:1, x:0, duration:.7, ease:'power3.out',
          scrollTrigger: { trigger:el, start:'top 88%', once:true }
        }
    );
});

/* ── MAGNETIC BUTTONS ──────────────────── */
qa('.mag-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
        const r  = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width/2)  * .3;
        const dy = (e.clientY - r.top  - r.height/2) * .3;
        gsap.to(btn, { x:dx, y:dy, duration:.35, ease:'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x:0, y:0, duration:.6, ease:'elastic.out(1,.6)' });
    });
});

/* ── HOVER SHIMMER ON BRAND BAR ────────── */
qa('.bb-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
        gsap.to(item.querySelector('.bb-num'), {
            color: '#E8C87A', duration:.2
        });
    });
    item.addEventListener('mouseleave', () => {
        gsap.to(item.querySelector('.bb-num'), {
            color: '#C9A96E', duration:.3
        });
    });
});
