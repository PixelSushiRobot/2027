(() => {
    // One doomsday for everyone: midnight UTC, like a block timestamp
    const DEADLINE = new Date(Date.UTC(2027, 0, 1));

    // Test hook: ?simulate=2027 jumps past the deadline; ?simulate=15 starts 15 seconds before it.
    const sim = new URLSearchParams(location.search).get('simulate') ?? '';
    const offset = sim === '2027' ? DEADLINE - Date.now() + 1000
        : /^\d+$/.test(sim) ? DEADLINE - Date.now() - Number(sim) * 1000
            : 0;
    const now = () => Date.now() + offset;

    const nope = el => {
        el.classList.remove('nope');
        void el.offsetWidth;
        el.classList.add('nope');
        setTimeout(() => el.classList.remove('nope'), 450);
    };

    // ---------- Countdown + post-2027 state ----------

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = document.querySelector('.countdown-section');
    const units = [...section.querySelectorAll('.countdown-unit')];
    const cd = ['cd-days', 'cd-hours', 'cd-mins', 'cd-secs'].map(id => document.getElementById(id));

    // Per-unit stagger and tilt for the fall/rebuild animations
    ['-18deg', '12deg', '-8deg', '22deg'].forEach((r, i) => {
        units[i].style.setProperty('--i', i);
        units[i].style.setProperty('--r', r);
    });

    const localDoom = DEADLINE.toLocaleString(undefined, {
        month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
    });
    document.querySelector('.countdown-caption').textContent =
        `* Assumes Tezos lasts exactly until Jan 1, 2027, 00:00 UTC (${localDoom} for you). This is generous.`;

    const TICKER_2027 = [
        '$2027', 'Tezos Still Here', 'Awkward', 'Extending Deadline To 2028?', 'Holders Vindicated (Somehow)',
        'Expired ✓', 'Still No Metals', 'Now What?', 'Do Nothing Forever', '$2027',
    ];

    // Detached stand-ins keep this script running against briefly cached older markup
    const optional = sel => document.querySelector(sel) || document.createElement('div');

    // Compact clock in the nav, so the countdown is in view wherever the visitor is
    const navClock = optional('.nav-clock');
    const navClockTime = optional('.nav-clock-time');

    // The permanent post-deadline page: red clock counting up, rewritten copy
    const applyAfterlife = () => {
        document.documentElement.classList.add('is-2027');
        document.querySelectorAll('[data-after]').forEach(el => el.textContent = el.dataset.after);
        document.querySelectorAll('[data-era]').forEach(el => el.hidden = el.dataset.era !== 'post');
        document.querySelector('.coin-hero').setAttribute('aria-label', 'Toppled gold $2027 coin');
        document.querySelector('.countdown-caption').textContent = "We'll update this when it dies. Probably.";
        section.querySelectorAll('.countdown-unit-label').forEach(l => l.innerHTML = `${l.textContent}<small>overdue</small>`);
        document.querySelectorAll('.ticker-group').forEach(g =>
            g.innerHTML = TICKER_2027.map(t => `<span class="ticker-item">${t}</span>`).join(''));
        document.querySelectorAll('.js-acquire').forEach(btn => btn.textContent = 'Too late.');
    };

    const killCoin = () => document.querySelector('.coin-hero').classList.add('coin-dead');

    // Live viewers only: flatline, clock falls apart, coin topples, clock rebuilds counting up
    let doomHold = false;
    const playDoom = () => {
        doomHold = true;
        section.classList.add('doom-flatline');
        setTimeout(() => {
            section.classList.add('doom-fall');
            killCoin();
        }, 1300);
        setTimeout(() => {
            section.classList.remove('doom-flatline', 'doom-fall');
            applyAfterlife();
            section.classList.add('doom-rebuild');
            doomHold = false;
            tick();
            setTimeout(() => section.classList.remove('doom-rebuild'), 1200);
        }, 3000);
    };

    let afterlife = false, wasCounting = false;
    const enterAfterlife = live => {
        afterlife = true;
        // Only visitors who were here for the switch keep the nav link afterward
        navClock.hidden = !live;
        navClock.classList.remove('is-imminent');
        if (live) navClockTime.textContent = 'RIP ↓';
        if (live && !reducedMotion) return playDoom();
        killCoin();
        applyAfterlife();
    };

    const pad = (n, len = 2) => String(n).padStart(len, '0');
    const render = ms => {
        const d = Math.floor(ms / 86400000);
        const hms = [ms % 86400000 / 3600000, ms % 3600000 / 60000, ms % 60000 / 1000].map(n => pad(Math.floor(n)));
        cd[0].textContent = pad(d, 3);
        hms.forEach((v, i) => cd[i + 1].textContent = v);
        if (!afterlife) navClockTime.textContent = (d ? `${d}d ` : '') + hms.join(':');
    };

    // Counts down to the deadline, then keeps going as a count-up of time overdue
    function tick() {
        const diff = DEADLINE - now();
        if (diff > 0) {
            wasCounting = true;
            navClock.hidden = false;
            navClock.classList.toggle('is-imminent', diff <= 600000); // last ten minutes
            return render(diff);
        }
        if (!afterlife) enterAfterlife(wasCounting);
        render(doomHold ? 0 : -diff);
    }
    tick();
    setInterval(tick, 1000);

    // ---------- Ticker pause ----------

    const ticker = document.querySelector('.ticker-wrap');
    const tickerToggle = optional('.ticker-toggle');
    tickerToggle.hidden = false;
    tickerToggle.addEventListener('click', () => {
        const paused = ticker.classList.toggle('is-paused');
        tickerToggle.setAttribute('aria-label', paused ? 'Play ticker' : 'Pause ticker');
    });

    // ---------- Scroll reveal ----------

    const observer = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('visible');
        observer.unobserve(target);
    }), { threshold: 0.1 });
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    // Hide content for the reveal only now, so it stays visible if this script fails
    document.documentElement.classList.add('js');

    // ---------- Dialog plumbing ----------

    const dialogs = {
        pow: document.getElementById('pow'),
        paper: document.getElementById('paper'),
        waitlist: document.getElementById('waitlist'),
    };
    const hooks = {};
    let lastOpener = null;

    const showPanel = (dialog, name) => dialog.querySelectorAll('[data-panel]')
        .forEach(p => p.hidden = p.dataset.panel !== name);

    Object.entries(dialogs).forEach(([name, dialog]) => {
        dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener('close', () => {
            hooks[name]?.close?.();
            lastOpener?.focus();
        });
    });

    document.querySelectorAll('[data-close]').forEach(btn =>
        btn.addEventListener('click', () => btn.closest('dialog').close()));

    // After the deadline, the first press refuses and turns the button into a way in
    const LATE_ENTRY = {
        pow: { label: 'Enter anyway →', note: 'Too late. $2027 expired. Press "Enter anyway" to do nothing in its memory.' },
        waitlist: { label: 'Queue anyway →', note: 'Too late. The line closed in 2027. Press "Queue anyway" to join it regardless.' },
    };
    const lateNote = optional('.late-note');
    const refusedAt = {};
    let lateTimer = 0;
    const hideLateNote = () => {
        clearTimeout(lateTimer);
        lateNote.textContent = '';
    };

    document.querySelectorAll('[data-action]').forEach(btn => btn.addEventListener('click', () => {
        const name = btn.dataset.action;
        if (afterlife && btn.classList.contains('js-acquire')) {
            if (doomHold) return nope(btn); // the clock is still falling apart
            if (!(name in refusedAt)) {
                refusedAt[name] = performance.now();
                document.querySelectorAll(`.js-acquire[data-action="${name}"]`).forEach(b => {
                    b.textContent = LATE_ENTRY[name].label;
                    b.classList.add('is-late-entry');
                });
                nope(btn);
                hideLateNote();
                // Keep the notice clear of the button the visitor is about to press again
                lateNote.classList.toggle('is-top', btn.getBoundingClientRect().top > innerHeight / 2);
                lateNote.textContent = LATE_ENTRY[name].note;
                lateTimer = setTimeout(hideLateNote, 7000);
                return;
            }
            if (performance.now() - refusedAt[name] < 400) return; // a double click shouldn't skip the refusal
            hideLateNote();
        }
        lastOpener = btn;
        hooks[name]?.open?.();
        dialogs[name].showModal();
    }));

    // ---------- Proof-of-Waiting ----------

    {
        const pow = dialogs.pow;
        const $ = sel => pow.querySelector(sel);
        const stage = $('.pow-stage'), time = $('.pow-time'), fill = $('.pow-bar-fill');
        const status = $('.pow-status'), attemptsEl = $('.pow-attempts'), startBtn = $('.pow-start');
        const certTitle = $('.cert-title'), shareLink = $('.cert-share');

        const DURATION = 20270;
        const ARM_DELAY = 400;       // ignore the click that started it
        const MOVE_TOLERANCE = 12;   // px of hand tremor we forgive
        const VIOLATIONS = [
            'Inaction violated. Patience Ledger notified.',
            'You moved. The chain felt that.',
            'A true holder would not have done that.',
            'Voluntary Abstention Event revoked.',
            'Even Tezos governance moves slower than that.',
            'Please stop doing things.',
        ];
        const INPUTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'];

        let running = false, startT = 0, raf = 0, armTimer = 0, origin = null;
        let attempts = 0, violatedAt = 0, cert = null;
        const lateCopy = [...pow.querySelectorAll('[data-late]')].map(el => [el, el.textContent]);

        const render = msLeft => {
            time.textContent = (msLeft / 1000).toFixed(2);
            fill.style.width = `${(1 - msLeft / DURATION) * 100}%`;
        };

        const onInput = e => {
            if (e.type === 'keydown' && e.key === 'Escape') return; // let the dialog close
            if (e.type === 'pointermove') {
                if (!origin) return void (origin = { x: e.clientX, y: e.clientY });
                if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) < MOVE_TOLERANCE) return;
            }
            violate();
        };
        const onHidden = () => { if (document.hidden) violate(); };

        const arm = () => {
            INPUTS.forEach(t => addEventListener(t, onInput, { capture: true, passive: true }));
            document.addEventListener('visibilitychange', onHidden);
            addEventListener('blur', violate);
        };
        const disarm = () => {
            clearTimeout(armTimer);
            INPUTS.forEach(t => removeEventListener(t, onInput, { capture: true }));
            document.removeEventListener('visibilitychange', onHidden);
            removeEventListener('blur', violate);
        };

        const stop = () => {
            running = false;
            cancelAnimationFrame(raf);
            disarm();
            pow.classList.remove('is-running');
        };

        const frame = t => {
            if (!running) return;
            const left = Math.min(DURATION, Math.max(0, DURATION - (t - startT)));
            render(left);
            if (left === 0) return succeed();
            raf = requestAnimationFrame(frame);
        };

        const start = e => {
            if (performance.now() - violatedAt < 500) return;
            attempts++;
            running = true;
            // Keyboard-activated clicks have no real pointer position
            origin = e.detail ? { x: e.clientX, y: e.clientY } : null;
            pow.classList.remove('is-violated');
            pow.classList.add('is-running');
            startBtn.hidden = true;
            status.textContent = 'Verifying inaction. Hands off everything.';
            stage.focus();
            startT = performance.now();
            raf = requestAnimationFrame(frame);
            armTimer = setTimeout(arm, ARM_DELAY);
        };

        const violate = () => {
            if (!running) return;
            stop();
            violatedAt = performance.now();
            render(DURATION);
            status.textContent = VIOLATIONS[(attempts - 1) % VIOLATIONS.length];
            attemptsEl.textContent = `Failed attempts: ${attempts}`;
            startBtn.textContent = 'Try doing nothing again';
            startBtn.hidden = false;
            startBtn.focus();
            pow.classList.remove('is-violated');
            void pow.offsetWidth;
            pow.classList.add('is-violated');
        };

        const succeed = () => {
            stop();
            lateCopy.forEach(([el, pre]) => el.textContent = afterlife ? el.dataset.late : pre);
            cert = {
                late: afterlife,
                serial: `VAE-${Math.random().toString(16).slice(2, 6).toUpperCase()}-2027`,
                issued: new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }),
                attempts: attempts === 1 ? '1 (suspiciously calm)' : String(attempts),
            };
            attempts = 0;
            document.getElementById('cert-serial').textContent = cert.serial;
            document.getElementById('cert-date').textContent = cert.issued;
            document.getElementById('cert-attempts').textContent = cert.attempts;
            const url = location.href.split(/[?#]/)[0];
            const brag = cert.late
                ? 'I missed the $2027 deadline and did absolutely nothing for 20.27 seconds anyway. Rewarded with nothing, posthumously.'
                : 'I did absolutely nothing for 20.27 seconds and was rewarded with nothing. Proof-of-Waiting verified.';
            shareLink.href = 'https://x.com/intent/tweet?text=' + encodeURIComponent(`${brag} $2027 ${url}`);
            showPanel(pow, 'cert');
            certTitle.focus();
        };

        startBtn.addEventListener('click', start);
        $('.cert-download').addEventListener('click', () => cert && downloadCertificate(cert));

        hooks.pow = {
            open() {
                showPanel(pow, 'intro');
                pow.classList.remove('is-violated', 'is-running');
                render(DURATION);
                status.textContent = 'Hands off the mouse, keyboard, trackpad and tabs.';
                attemptsEl.textContent = attempts ? `Failed attempts: ${attempts}` : '';
                startBtn.textContent = afterlife ? "I'm late, but ready to do nothing" : "I'm ready to do nothing";
                startBtn.hidden = false;
            },
            close: stop,
        };
    }

    function downloadCertificate({ serial, issued, attempts, late }) {
        const c = document.createElement('canvas');
        c.width = 1200;
        c.height = 630;
        const g = c.getContext('2d');
        const display = "'Archivo Black', 'Arial Black', sans-serif";
        const body = "Rubik, 'Helvetica Neue', Arial, sans-serif";
        const fit = (text, x, y, size, family, maxW, weight = '') => {
            let s = size;
            do { g.font = `${weight} ${s}px ${family}`; s -= 2; } while (g.measureText(text).width > maxW && s > 12);
            g.fillText(text, x, y);
        };

        g.fillStyle = '#ffdc33'; g.fillRect(0, 0, 1200, 630);
        g.fillStyle = '#fff6c2'; g.fillRect(48, 48, 1104, 534);
        g.strokeStyle = '#0f0f0f';
        g.lineWidth = 10; g.strokeRect(48, 48, 1104, 534);
        g.lineWidth = 3; g.strokeRect(72, 72, 1056, 486);

        g.fillStyle = '#0f0f0f';
        g.textAlign = 'center';
        fit(`PROOF-OF-WAITING™ · ${late ? 'POSTHUMOUS' : 'OFFICIAL'} RECORD`, 600, 130, 22, body, 900, '700');
        fit(late ? 'CERTIFICATE OF LATE INACTION' : 'CERTIFICATE OF INACTION', 600, 222, 72, display, 960);
        fit('This certifies that one anonymous holder did absolutely nothing', 600, 290, 30, body, 960);
        fit(late ? 'for 20.27 consecutive seconds, well after the deadline.' : 'for 20.27 consecutive seconds.', 600, 334, 30, body, 960);
        g.fillRect(140, 378, 920, 4);

        g.textAlign = 'left';
        [['SERIAL', serial, 140], ['ISSUED', issued, 460], ['ATTEMPTS', attempts, 780]].forEach(([label, value, x]) => {
            g.fillStyle = '#555';
            fit(label, x, 428, 18, body, 280, '700');
            g.fillStyle = '#0f0f0f';
            fit(value, x, 466, 26, display, 280);
        });

        g.textAlign = 'center';
        fit(late ? 'Reward: still nothing. The token expired.  ·  $2027' : 'Reward: nothing, exactly as promised.  ·  $2027', 560, 530, 20, body, 560, '700');

        g.save();
        g.translate(985, 512);
        g.rotate(-0.16);
        g.globalAlpha = 0.85;
        g.strokeStyle = g.fillStyle = '#ff3535';
        g.lineWidth = 6;
        g.strokeRect(-130, -32, 260, 64);
        fit(late ? 'FASHIONABLY IDLE' : 'VERIFIED IDLE', 0, 12, 32, display, 230);
        g.restore();

        c.toBlob(blob => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `2027-certificate-${serial}.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        });
    }

    // ---------- Beige Paper ----------

    {
        const sheet = dialogs.paper.querySelector('.paper-sheet');
        const note = dialogs.paper.querySelector('.paper-note');
        const NOPES = [
            'Page 2 unlocks January 1, 2027. Patience.',
            'Still not 2027.',
            'Clicking harder does not make 2027 arrive faster.',
            'This is the Beige Paper. All of it. For now.',
            'You have now read the Beige Paper more times than its author.',
        ];
        let clicks = 0;

        dialogs.paper.querySelector('.paper-next').addEventListener('click', () => {
            note.textContent = afterlife
                ? "It's 2027. Page 2 is also blank. We did say TBD."
                : NOPES[Math.min(clicks++, NOPES.length - 1)];
            nope(sheet);
        });

        hooks.paper = {
            open() { clicks = 0; note.textContent = ''; },
        };
    }

    // ---------- Waitlist ----------

    {
        const wl = dialogs.waitlist;
        const $ = sel => wl.querySelector(sel);
        const fill = $('.wl-fill'), pct = $('.wl-pct'), count = $('.wl-count'), note = $('.wl-note');
        const joinBtn = $('.wl-join'), pos = $('.wl-pos');
        let timers = [], joined = false, worldwide = 0;

        // Zeno's progress bar: halves the remaining distance each step, never arrives
        const setStep = n => {
            const p = n ? 100 - 100 / 2 ** n : 0;
            fill.style.width = `${p}%`;
            pct.textContent = `${p.toFixed(Math.min(Math.max(0, n - 2), 9))}%`;
        };

        joinBtn.addEventListener('click', () => {
            showPanel(wl, 'line');
            note.textContent = joined
                ? 'You rejoined the line. You are still #2,027.'
                : afterlife
                    ? 'Welcome, belatedly. The event is over. Please do nothing while you wait.'
                    : 'Welcome. Please do nothing while you wait.';
            joined = true;

            let n = 0;
            setStep(0);
            requestAnimationFrame(() => setStep(++n));
            timers.push(setInterval(() => { if (n < 30) setStep(++n); }, 1800));

            worldwide ||= 1900 + Math.floor(Math.random() * 120);
            count.textContent = worldwide.toLocaleString();
            timers.push(setInterval(() => {
                if (Math.random() < 0.25) {
                    worldwide--;
                    note.textContent = 'Someone checked their balance. They have been removed from the line.';
                } else {
                    worldwide += 1 + Math.floor(Math.random() * 2);
                }
                count.textContent = worldwide.toLocaleString();
            }, 3200));

            pos.focus();
        });

        hooks.waitlist = {
            open() {
                showPanel(wl, 'intro');
                joinBtn.textContent = joined ? 'Rejoin the line' : afterlife ? 'Join the line anyway' : 'Join the line';
            },
            close() {
                timers.forEach(clearInterval);
                timers = [];
            },
        };
    }
})();
