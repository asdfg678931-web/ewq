/**
 * business.js — 사업 분야 페이지 전용 스크립트
 */

document.addEventListener('DOMContentLoaded', () => {

    // ── 햄버거 메뉴 ──────────────────────────────────
    const hamburger = document.querySelector('.hamburger');
    const navLinks  = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const open = navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', open);
        });
        navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        }));
        document.addEventListener('click', e => {
            if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // ── 스크롤 Navbar 강조 ──────────────────────────
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.style.background = window.scrollY > 50
            ? 'rgba(5,5,10,0.98)' : 'rgba(5,5,10,0.85)';
        navbar.style.boxShadow  = window.scrollY > 50
            ? '0 4px 30px rgba(0,0,0,0.5)' : 'none';
    }, { passive: true });

    // ── IntersectionObserver 스크롤 애니메이션 ───────
    const animEls = document.querySelectorAll(
        '.fade-in-up, .slide-in-left, .slide-in-right, .fade-in'
    );
    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    animEls.forEach(el => io.observe(el));

    // ── 히어로 즉시 가시화 ──────────────────────────
    setTimeout(() => {
        document.querySelectorAll('.biz-hero .fade-in-up').forEach(el => el.classList.add('visible'));
    }, 80);

    // ── Canvas 파티클 (히어로 배경) ──────────────────
    const canvas = document.getElementById('biz-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let W, H, particles = [];

        function resize() {
            W = canvas.width  = canvas.parentElement.offsetWidth;
            H = canvas.height = canvas.parentElement.offsetHeight;
        }
        resize();
        window.addEventListener('resize', resize, { passive: true });

        class P {
            constructor() { this.init(); }
            init() {
                this.x  = Math.random() * W;
                this.y  = Math.random() * H;
                this.vx = (Math.random() - .5) * .45;
                this.vy = (Math.random() - .5) * .45;
                this.r  = Math.random() * 1.6 + .4;
                this.a  = Math.random() * .55 + .1;
            }
            tick() {
                this.x += this.vx; this.y += this.vy;
                if (this.x < -10 || this.x > W + 10) this.vx *= -1;
                if (this.y < -10 || this.y > H + 10) this.vy *= -1;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0,229,255,${this.a})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < 70; i++) particles.push(new P());

        const mouse = { x: null, y: null };
        canvas.parentElement.addEventListener('mousemove', e => {
            const r = canvas.getBoundingClientRect();
            mouse.x = e.clientX - r.left;
            mouse.y = e.clientY - r.top;
        }, { passive: true });
        canvas.parentElement.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; }, { passive: true });

        let rafOn = true;
        function render() {
            if (!rafOn) return;
            ctx.clearRect(0, 0, W, H);

            // 중앙 글로우
            const g = ctx.createRadialGradient(W/2, H*0.4, 0, W/2, H*0.4, W * .6);
            g.addColorStop(0, 'rgba(0,229,255,0.05)');
            g.addColorStop(1, 'rgba(5,5,10,0)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

            const MAX = 130, MMAX = 170;
            for (let i = 0; i < particles.length; i++) {
                particles[i].tick(); particles[i].draw();

                if (mouse.x !== null) {
                    const dx = particles[i].x - mouse.x, dy = particles[i].y - mouse.y;
                    const d  = Math.hypot(dx, dy);
                    if (d < MMAX) {
                        const op = (1 - d/MMAX) * .5;
                        ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = `rgba(0,229,255,${op})`; ctx.lineWidth = 1; ctx.stroke();
                        particles[i].vx += -dx/d * .012;
                        particles[i].vy += -dy/d * .012;
                    }
                }
                for (let j = i+1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
                    const d  = Math.hypot(dx, dy);
                    if (d < MAX) {
                        ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(0,229,255,${(1-d/MAX)*.16})`; ctx.lineWidth = .8; ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(render);
        }
        render();

        const heroSec = document.querySelector('.biz-hero');
        new IntersectionObserver(([e]) => {
            rafOn = e.isIntersecting;
            if (rafOn) render();
        }, { threshold: 0 }).observe(heroSec);
    }

    // ── 카운터 애니메이션 ────────────────────────────
    function easeOut(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

    function animCount(el, target, dur = 1800) {
        const s = performance.now();
        const tick = (now) => {
            const t = Math.min((now - s) / dur, 1);
            el.textContent = Number.isInteger(target)
                ? Math.floor(easeOut(t) * target)
                : (easeOut(t) * target).toFixed(1);
            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = target;
        };
        requestAnimationFrame(tick);
    }

    const kpiMap = [
        { id: 'kpi-domains',  val: 6    },
        { id: 'kpi-market',   val: 105.6 },
        { id: 'kpi-tech',     val: 20   },
        { id: 'kpi-products', val: 6    },
    ];

    const kpiDone = { done: false };
    new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !kpiDone.done) {
            kpiDone.done = true;
            kpiMap.forEach(({ id, val }) => {
                const el = document.getElementById(id);
                if (el) animCount(el, val);
            });
        }
    }, { threshold: .4 }).observe(document.querySelector('.biz-hero'));

    // ── 진행 바 스크롤 트리거 ──────────────────────
    document.querySelectorAll('.biz-bar-fill, .biz-mcard-fill').forEach(fill => {
        const tw = fill.getAttribute('data-w');
        if (!tw) return;
        fill.style.width = '0%';
        new IntersectionObserver(([e]) => {
            if (e.isIntersecting) {
                fill.style.width = tw + '%';
                e.target._observer && e.target._observer.unobserve(e.target);
            }
        }, { threshold: .5 }).observe(fill);
    });

    // ── 서빙 로봇 라이브 대시보드 시뮬레이션 ─────────
    const statuses = ['자율 주행 중', '경로 탐색 중', '장애물 회피', '대기 중', '테이블 배송 완료'];
    let battery = 82, deliveries = 47;

    const liveSt  = document.getElementById('biz-live-status');
    const miniBat = document.getElementById('biz-mini-bat');
    const batTxt  = document.getElementById('biz-bat-txt');
    const delCnt  = document.getElementById('biz-delivery-count');

    if (liveSt && miniBat && batTxt && delCnt) {
        delCnt.textContent = deliveries;
        setInterval(() => {
            battery -= Math.random() * .4 + .1;
            if (battery < 20) battery = 100;
            const b = battery.toFixed(1);
            miniBat.style.width = b + '%';
            batTxt.textContent  = b + '%';
            if (Math.random() > .65) liveSt.textContent = statuses[Math.floor(Math.random()*statuses.length)];
            if (Math.random() > .8) { deliveries++; delCnt.textContent = deliveries; }
        }, 2500);
    }

    // ── AI 불량 감지 그리드 시뮬레이션 ──────────────
    const grid = document.getElementById('defect-grid');
    const accEl  = document.getElementById('defect-accuracy');
    const cntEl  = document.getElementById('defect-count');

    if (grid && accEl && cntEl) {
        const COLS = 8, ROWS = 4;
        const cells = [];
        for (let i = 0; i < COLS * ROWS; i++) {
            const c = document.createElement('div');
            c.className = 'biz-defect-cell ok';
            grid.appendChild(c);
            cells.push(c);
        }

        let defectCount = 0;
        const INTERVAL = 800;

        setInterval(() => {
            // 랜덤 셀 초기화
            cells.forEach(c => c.className = 'biz-defect-cell ok');
            defectCount = Math.floor(Math.random() * 3);
            const pool = [...Array(cells.length).keys()].sort(() => Math.random() - .5);
            for (let i = 0; i < defectCount; i++) cells[pool[i]].className = 'biz-defect-cell ng';
            cntEl.textContent = defectCount;
            accEl.textContent  = (99 + Math.random() * .9).toFixed(1);
        }, INTERVAL * 5);

        // 스캔 애니메이션 (셀 순차 하이라이트)
        let scanIdx = 0;
        setInterval(() => {
            cells.forEach((c, i) => {
                if (c.className.includes('ng')) return;
                c.style.opacity = i === scanIdx ? '0.6' : '1';
            });
            scanIdx = (scanIdx + 1) % cells.length;
        }, INTERVAL / 8);
    }

    // ── AI 로봇 감정 표현 사이클 ────────────────────
    const face    = document.getElementById('robot-face');
    const mouth   = document.getElementById('robot-mouth');
    const emoLbl  = document.getElementById('emotion-label');

    const emotions = [
        { label: '😊 기쁨 모드',   mouthR: '0 0 15px 15px', h: '12px', color: '#ab47bc' },
        { label: '😮 놀람 모드',   mouthR: '50%',            h: '14px', color: '#7e57c2' },
        { label: '😌 집중 모드',   mouthR: '0',              h: '3px',  color: '#5c6bc0' },
        { label: '🤔 생각 중...',  mouthR: '15px 0 0 15px',  h: '8px',  color: '#3949ab' },
        { label: '😄 에너지 충만', mouthR: '0 0 20px 20px',  h: '16px', color: '#e91e63' },
    ];
    let emoIdx = 0;

    if (mouth && emoLbl) {
        setInterval(() => {
            emoIdx = (emoIdx + 1) % emotions.length;
            const e = emotions[emoIdx];
            mouth.style.borderRadius = e.mouthR;
            mouth.style.height = e.h;
            mouth.style.borderColor = e.color;
            emoLbl.textContent = e.label;
            emoLbl.style.color = e.color;

            // 눈동자 이동
            document.querySelectorAll('.biz-pupil').forEach(p => {
                p.style.transform = `translate(${(Math.random()-0.5)*4}px, ${(Math.random()-0.5)*4}px)`;
            });
        }, 2000);
    }

    // ── 도메인 네비 버튼 activestate ─────────────────
    const sections = document.querySelectorAll('.biz-domain[id]');
    const dnavItems = document.querySelectorAll('.biz-dnav-item');

    const sectionObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const id = e.target.id;
                dnavItems.forEach(it => {
                    it.classList.toggle('dnav-active', it.getAttribute('href') === '#' + id);
                });
            }
        });
    }, { threshold: .4 });

    sections.forEach(s => sectionObs.observe(s));

    // ── 부드러운 앵커 스크롤 ─────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const id = a.getAttribute('href');
            if (id === '#') return;
            const el = document.querySelector(id);
            if (el) {
                e.preventDefault();
                const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
                window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH - 20, behavior: 'smooth' });
            }
        });
    });
});
