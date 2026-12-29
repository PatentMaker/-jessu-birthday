/* ==========================================================================
   JESA DELPHIN — Birthday Website
   Clean vanilla JavaScript (no jQuery)
   Original design preserved; credentials updated.
   Created with love by Jewin
   ========================================================================== */

(function () {
    'use strict';

    // ------------------------------------------------------------------
    // Personal details (credentials)
    // ------------------------------------------------------------------
    const CONFIG = {
        recipient: 'JESA DELPHIN',
        creator: 'Jewin',
        birthday: '30 DECEMBER 2026'
    };

    const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ------------------------------------------------------------------
    // Elements
    // ------------------------------------------------------------------
    const dateSpan = document.querySelector('.date__of__birth span');
    const btnLetter = document.getElementById('btn__letter');
    const boxMail = document.querySelector('.boxMail');
    const closeBtn = document.querySelector('.fa-xmark');
    const mailContainer = document.querySelector('.boxMail-container');

    const momPlaceholder = document.getElementById('momPlaceholder');
    const modalPhoto = document.getElementById('modalPhoto');
    const modalPlaceholder = document.getElementById('modalPlaceholder');

    const bgMusic = document.getElementById('bgMusic');
    const musicToggle = document.getElementById('musicToggle');

    // ------------------------------------------------------------------
    // Typing effect for the birthday date
    // ------------------------------------------------------------------
    function typeDate() {
        if (!dateSpan) return;
        const chars = CONFIG.birthday.split('');
        let i = 0;
        const timer = setInterval(function () {
            if (i < chars.length) {
                dateSpan.textContent += chars[i];
                i++;
            } else {
                clearInterval(timer);
                // decorative stars on each side
                const leftStar = document.createElement('i');
                leftStar.className = 'fa-solid fa-star';
                const rightStar = leftStar.cloneNode(true);
                dateSpan.parentElement.prepend(leftStar);
                dateSpan.parentElement.appendChild(rightStar);
            }
        }, 100);
    }

    // ------------------------------------------------------------------
    // Portrait album: gentle crossfade inside the circular frame
    // ------------------------------------------------------------------
    function initHeroPortrait() {
        const slides = Array.from(document.querySelectorAll('.portrait-slide'));
        if (!slides.length) return;

        // Ignore any slide that failed to load (no broken image ever shows).
        const usable = slides.filter(function (img) {
            return !(img.complete && img.naturalWidth === 0);
        });
        if (!usable.length) return; // the JD placeholder stays visible

        if (momPlaceholder) momPlaceholder.style.display = 'none';

        usable.forEach(function (img) {
            img.addEventListener('error', function () { img.classList.remove('active'); });
            img.classList.remove('active');
        });
        usable[0].classList.add('active');

        if (usable.length > 1 && !REDUCED_MOTION) {
            let index = 0;
            setInterval(function () {
                usable[index].classList.remove('active');
                index = (index + 1) % usable.length;
                usable[index].classList.add('active');
            }, 5000);
        }
    }

    // ------------------------------------------------------------------
    // Modal avatar fallback
    // ------------------------------------------------------------------
    function initModalPhoto() {
        if (!modalPhoto || !modalPlaceholder) return;
        modalPlaceholder.style.display = 'none';
        modalPhoto.style.display = 'block';
        modalPhoto.addEventListener('error', function () {
            modalPhoto.style.display = 'none';
            modalPlaceholder.style.display = 'flex';
        });
    }

    // ------------------------------------------------------------------
    // Birthday letter modal (boxMail) — open / close
    // ------------------------------------------------------------------
    let modalOpen = false;

    function openModal() {
        if (modalOpen || !boxMail) return;
        modalOpen = true;
        boxMail.classList.add('active');
        document.body.style.overflow = 'hidden';
        tryPlayMusic();
        if (closeBtn && closeBtn.focus) closeBtn.focus();
    }

    function closeModal() {
        if (!modalOpen) return;
        modalOpen = false;
        boxMail.classList.remove('active');
        document.body.style.overflow = '';
    }

    function initModal() {
        if (!btnLetter || !boxMail) return;

        btnLetter.addEventListener('click', openModal);

        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
            closeBtn.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    closeModal();
                }
            });
        }

        // Clicking on the dark backdrop closes the envelope.
        boxMail.addEventListener('click', function (e) {
            if (e.target === boxMail) closeModal();
        });

        // Escape key closes the modal.
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modalOpen) closeModal();
        });

        // Clicks inside the envelope must not bubble to the backdrop.
        if (mailContainer) {
            mailContainer.addEventListener('click', function (e) {
                e.stopPropagation();
            });
        }
    }

    // ------------------------------------------------------------------
    // Birthday music — starts on the first visitor interaction
    // (browsers block unprompted audio) and can be paused with the button
    // ------------------------------------------------------------------
    let tryPlayMusic = function () {};

    function initMusic() {
        if (!bgMusic || !musicToggle) return;

        const icon = musicToggle.querySelector('i');
        const label = musicToggle.querySelector('.music-toggle__label');
        let userPaused = false;

        bgMusic.volume = 0.7;

        function updateMusicUI() {
            const playing = !bgMusic.paused && !bgMusic.ended;
            musicToggle.classList.toggle('is-playing', playing);
            if (icon) icon.className = 'fa-solid ' + (playing ? 'fa-volume-high' : 'fa-volume-xmark');
            const text = playing ? 'Pause music' : 'Play music';
            musicToggle.setAttribute('aria-label', text);
            musicToggle.setAttribute('aria-pressed', String(playing));
            musicToggle.title = text;
            if (label) label.textContent = text;
        }

        function playMusic() {
            if (bgMusic.paused) {
                const playPromise = bgMusic.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(function () { updateMusicUI(); });
                }
            }
        }

        tryPlayMusic = function () {
            if (userPaused) return;
            playMusic();
        };

        // Browsers only allow sound after a user gesture: start on the first
        // tap / click / key press anywhere outside the toggle button.
        function startMusicOnFirstGesture(e) {
            if (e && e.target && musicToggle.contains(e.target)) return;
            tryPlayMusic();
        }

        ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function (evt) {
            document.addEventListener(evt, startMusicOnFirstGesture, { passive: true });
        });

        musicToggle.addEventListener('click', function () {
            if (bgMusic.paused) {
                userPaused = false;
                playMusic();
            } else {
                userPaused = true;
                bgMusic.pause();
            }
            updateMusicUI();
        });

        ['play', 'playing', 'pause', 'ended'].forEach(function (evt) {
            bgMusic.addEventListener(evt, updateMusicUI);
        });

        bgMusic.addEventListener('error', function () {
            musicToggle.disabled = true;
            musicToggle.setAttribute('aria-label', 'Birthday music unavailable');
            musicToggle.title = 'Birthday music unavailable';
            if (label) label.textContent = 'Music unavailable';
            musicToggle.classList.add('is-unavailable');
        });

        updateMusicUI();

        // Try to autoplay straight away; if the browser blocks it, the first
        // user interaction above will start the song instead.
        playMusic();
    }

    // ------------------------------------------------------------------
    // Make-a-wish scene, the memories reveal & photo lightbox
    // ------------------------------------------------------------------
    const MEMORIES = [
        { src: './images/mom-1.jpg', caption: 'Among the tea gardens, together', pos: '43% 32%' },
        { src: './images/mom-4.jpg', caption: 'Family — my favourite people', pos: '45% 35%' },
        { src: './images/mom-2.jpg', caption: 'A wild little adventure', pos: '50% 20%' },
        { src: './images/mom-5.jpg', caption: 'Laughter at home', pos: '50% 30%' },
        { src: './images/mom-3.jpg', caption: 'Movie night with the whole crew', pos: '55% 35%' },
        { src: './images/mom-6.jpg', caption: 'Front-row seats, best company', pos: '40% 30%' }
    ];

    const btnWish = document.getElementById('btn__wish');
    const wishScene = document.getElementById('wishScene');
    const wishSceneClose = document.getElementById('wishSceneClose');
    const wishCard = document.getElementById('wishCard');
    const wishTitle = document.getElementById('wishTitle');
    const wishNote = document.getElementById('wishNote');
    const wishCounter = document.getElementById('wishCounter');
    const wishFxCanvas = document.getElementById('wishFx');
    const candles = Array.from(document.querySelectorAll('#wishCandles .candle'));
    const memoriesOverlay = document.getElementById('memories');
    const memoriesClose = document.getElementById('memoriesClose');
    const memoriesGrid = document.getElementById('memoriesGrid');
    const memoriesReopen = document.getElementById('memoriesReopen');
    const memoryLightbox = document.getElementById('memoryLightbox');
    const memoryLightboxClose = document.getElementById('memoryLightboxClose');
    const memoryLightboxImg = document.getElementById('memoryLightboxImg');
    const memoryLightboxCap = document.getElementById('memoryLightboxCap');

    let wishOpen = false;
    let memoriesOpen = false;
    let lightboxOpen = false;

    function syncBodyScroll() {
        const anyOpen = modalOpen || wishOpen || memoriesOpen || lightboxOpen;
        document.body.style.overflow = anyOpen ? 'hidden' : '';
    }

    // ---- tiny celebration sounds (soft, no extra files needed) ----
    let wishAudioCtx = null;
    function ensureWishAudio() {
        try {
            if (!wishAudioCtx) {
                wishAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (wishAudioCtx.state === 'suspended') wishAudioCtx.resume();
            return wishAudioCtx;
        } catch (err) {
            return null;
        }
    }

    function playPuff() {
        const ctx = ensureWishAudio();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.22);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    function playWishChime() {
        const ctx = ensureWishAudio();
        if (!ctx) return;
        const now = ctx.currentTime;
        [783.99, 880, 1046.5].forEach(function (freq, i) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.0001, now + i * 0.15);
            gain.gain.linearRampToValueAtTime(0.18, now + i * 0.15 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.15 + 1.2);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.15);
            osc.stop(now + i * 0.15 + 1.4);
        });
    }

    // ---- confetti hearts & petals on a little canvas ----
    const fxCanvas = wishFxCanvas;
    const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
    let fxPieces = [];
    let fxRunning = false;
    const FX_COLORS = ['#ff7882', '#ffb3ba', '#ffd7da', '#fff8e4', '#f7a8b2'];

    function fxResize() {
        if (!fxCanvas || !fxCtx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        fxCanvas.width = window.innerWidth * dpr;
        fxCanvas.height = window.innerHeight * dpr;
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function fxSpawn(x, y, vx, vy, size, shape) {
        fxPieces.push({
            x: x, y: y,
            vx: vx, vy: vy,
            size: size,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.12,
            shape: shape,
            color: FX_COLORS[Math.floor(Math.random() * FX_COLORS.length)],
            life: 0,
            maxLife: 140 + Math.random() * 60
        });
    }

    function fxBurst(x, y, n) {
        if (!fxCtx || REDUCED_MOTION) return;
        for (let i = 0; i < n; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 2.4;
            fxSpawn(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 1,
                2.5 + Math.random() * 3, Math.random() < 0.5 ? 'spark' : 'petal');
        }
        fxStart();
    }

    function fxRain(total) {
        if (!fxCtx || REDUCED_MOTION) return;
        const waves = 6;
        const perWave = Math.ceil(total / waves);
        for (let w = 0; w < waves; w++) {
            setTimeout(function () {
                for (let i = 0; i < perWave; i++) {
                    fxSpawn(
                        Math.random() * window.innerWidth,
                        -20 - Math.random() * 40,
                        (Math.random() - 0.5) * 1.4,
                        1.4 + Math.random() * 1.8,
                        4 + Math.random() * 5,
                        Math.random() < 0.45 ? 'heart' : (Math.random() < 0.6 ? 'petal' : 'spark')
                    );
                }
                fxStart();
            }, w * 170);
        }
    }

    function fxStart() {
        if (fxRunning) return;
        fxRunning = true;
        requestAnimationFrame(fxTick);
    }

    function fxTick() {
        if (!fxCtx) return;
        fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = fxPieces.length - 1; i >= 0; i--) {
            const p = fxPieces[i];
            p.life++;
            if (p.life > p.maxLife || p.y > window.innerHeight + 30) {
                fxPieces.splice(i, 1);
                continue;
            }
            p.vy = Math.min(p.vy + 0.035, 2.6);
            p.vx *= 0.995;
            p.x += p.vx + Math.sin(p.life * 0.05) * 0.35;
            p.y += p.vy;
            p.rot += p.vr;

            const fade = Math.min(1, (p.maxLife - p.life) / 40);
            fxCtx.save();
            fxCtx.translate(p.x, p.y);
            fxCtx.rotate(p.rot);
            fxCtx.globalAlpha = fade;
            fxCtx.fillStyle = p.color;
            fxCtx.strokeStyle = p.color;
            if (p.shape === 'heart') {
                const s = p.size * 0.55;
                fxCtx.beginPath();
                fxCtx.moveTo(0, s);
                fxCtx.bezierCurveTo(-s * 1.7, -s * 0.3, -s * 0.55, -s * 1.6, 0, -s * 0.55);
                fxCtx.bezierCurveTo(s * 0.55, -s * 1.6, s * 1.7, -s * 0.3, 0, s);
                fxCtx.fill();
            } else if (p.shape === 'petal') {
                fxCtx.beginPath();
                fxCtx.moveTo(0, -p.size);
                fxCtx.bezierCurveTo(p.size * 0.85, -p.size * 0.55, p.size * 0.75, p.size * 0.75, 0, p.size);
                fxCtx.bezierCurveTo(-p.size * 0.75, p.size * 0.75, -p.size * 0.85, -p.size * 0.55, 0, -p.size);
                fxCtx.fill();
            } else {
                fxCtx.lineWidth = 1.4;
                fxCtx.lineCap = 'round';
                fxCtx.beginPath();
                fxCtx.moveTo(-p.size, 0);
                fxCtx.lineTo(p.size, 0);
                fxCtx.moveTo(0, -p.size);
                fxCtx.lineTo(0, p.size);
                fxCtx.stroke();
            }
            fxCtx.restore();
        }
        if (fxPieces.length > 0) {
            requestAnimationFrame(fxTick);
        } else {
            fxRunning = false;
            fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
    }

    // ---- scene open / close helpers ----
    function showOverlay(el, onReady) {
        el.hidden = false;
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                el.classList.add('is-open');
                if (onReady) onReady();
            });
        });
    }

    function hideOverlay(el, done) {
        el.classList.remove('is-open');
        setTimeout(function () {
            el.hidden = true;
            if (done) done();
        }, 460);
    }

    function openWishScene() {
        if (!wishScene || wishOpen) return;
        wishOpen = true;
        syncBodyScroll();
        tryPlayMusic();
        fxResize();
        showOverlay(wishScene);
    }

    function closeWishScene() {
        if (!wishScene || !wishOpen) return;
        wishOpen = false;
        syncBodyScroll();
        hideOverlay(wishScene);
    }

    function finishWish() {
        if (wishCounter) wishCounter.textContent = '';
        if (wishTitle) wishTitle.textContent = 'Happy Birthday, Mom!';
        if (wishNote) wishNote.textContent = 'Your wish is on its way — now open your year of memories.';
        if (wishCard) wishCard.classList.add('is-celebrating');
        if (memoriesReopen) memoriesReopen.classList.add('is-visible');
        playWishChime();
        fxRain(90);
        setTimeout(function () {
            closeWishScene();
            setTimeout(openMemories, 240);
        }, 2000);
    }

    function openMemories() {
        if (!memoriesOverlay || memoriesOpen) return;
        memoriesOpen = true;
        syncBodyScroll();
        renderMemories();
        memoriesOverlay.scrollTop = 0;
        showOverlay(memoriesOverlay, function () {
            if (memoriesClose && memoriesClose.focus) memoriesClose.focus();
        });
    }

    function closeMemories() {
        if (!memoriesOverlay || !memoriesOpen) return;
        memoriesOpen = false;
        syncBodyScroll();
        hideOverlay(memoriesOverlay);
    }

    function renderMemories() {
        if (!memoriesGrid) return;
        const rotations = [-2.2, 1.8, -1.2, 2, -1.8, 1.4];
        memoriesGrid.replaceChildren.apply(memoriesGrid, MEMORIES.map(function (item, i) {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'polaroid';
            card.style.setProperty('--r', rotations[i % rotations.length] + 'deg');
            card.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
            card.setAttribute('aria-label', 'Open photo: ' + item.caption);

            const img = document.createElement('img');
            img.src = item.src;
            img.alt = item.caption;
            img.loading = 'lazy';
            img.style.objectPosition = item.pos;

            const caption = document.createElement('span');
            caption.className = 'polaroid__caption';
            caption.textContent = item.caption;

            card.appendChild(img);
            card.appendChild(caption);
            card.addEventListener('click', function () { openMemoryLightbox(item); });
            return card;
        }));
    }

    function openMemoryLightbox(item) {
        if (!memoryLightbox || lightboxOpen) return;
        lightboxOpen = true;
        syncBodyScroll();
        if (memoryLightboxImg) {
            memoryLightboxImg.src = item.src;
            memoryLightboxImg.alt = item.caption;
        }
        if (memoryLightboxCap) memoryLightboxCap.textContent = item.caption;
        showOverlay(memoryLightbox, function () {
            if (memoryLightboxClose && memoryLightboxClose.focus) memoryLightboxClose.focus();
        });
    }

    function closeLightbox() {
        if (!memoryLightbox || !lightboxOpen) return;
        lightboxOpen = false;
        syncBodyScroll();
        hideOverlay(memoryLightbox);
    }

    function initWishFlow() {
        if (!wishScene) return;

        fxResize();
        window.addEventListener('resize', fxResize);

        // Letter -> wish scene
        if (btnWish) {
            btnWish.addEventListener('click', function () {
                closeModal();
                setTimeout(openWishScene, 480);
            });
        }

        if (wishSceneClose) {
            wishSceneClose.addEventListener('click', closeWishScene);
        }

        // Blow out the candles, one gentle tap each
        let candlesOut = 0;
        candles.forEach(function (candle, index) {
            candle.addEventListener('click', function () {
                if (candle.classList.contains('is-out')) return;
                candle.classList.add('is-out');
                candlesOut++;
                playPuff();
                const rect = candle.getBoundingClientRect();
                fxBurst(rect.left + rect.width / 2, rect.bottom - 34, 12);
                const left = candles.length - candlesOut;
                if (left === 2 && wishCounter) wishCounter.textContent = 'Two candles left… keep wishing.';
                else if (left === 1 && wishCounter) wishCounter.textContent = 'One little flame more…';
                if (left === 0) finishWish();
            });
        });

        if (memoriesClose) memoriesClose.addEventListener('click', closeMemories);
        if (memoriesOverlay) {
            memoriesOverlay.addEventListener('click', function (e) {
                if (e.target === memoriesOverlay) closeMemories();
            });
        }
        if (memoryLightboxClose) memoryLightboxClose.addEventListener('click', closeLightbox);
        if (memoryLightbox) {
            memoryLightbox.addEventListener('click', function (e) {
                if (e.target === memoryLightbox) closeLightbox();
            });
        }
        if (memoriesReopen) {
            memoriesReopen.addEventListener('click', openMemories);
        }

        // Escape closes whichever layer is on top
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape') return;
            if (lightboxOpen) { closeLightbox(); return; }
            if (memoriesOpen) { closeMemories(); return; }
            if (wishOpen) closeWishScene();
        });
    }

    // ------------------------------------------------------------------
    // Initialisation
    // ------------------------------------------------------------------
    function init() {
        typeDate();
        initHeroPortrait();
        initModalPhoto();
        initModal();
        initMusic();
        initWishFlow();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
