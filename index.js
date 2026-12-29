/**
     * 1. WEB AUDIO API — Ambient Music Box & Subtle Synthesized Sound Effects
     *    Starts ONLY after explicit user interaction.
     */
    const AudioEngine = (() => {
      let ctx = null;
      let isPlaying = false;
      let musicTimer = null;
      let masterGain = null;

      // Gentle romantic ambient chord progression (Hz)
      const chords = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 392.00], // G6
      ];
      let chordIndex = 0;

      function ensureContext() {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          ctx = new AudioCtx();
          masterGain = ctx.createGain();
          masterGain.gain.value = 0.22;
          masterGain.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        return ctx;
      }

      function playChimeNote(freq, startTime, duration = 2.6, vol = 0.14) {
        const audio = ensureContext();
        if (!audio || !masterGain) return;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
      }

      function scheduleChord() {
        if (!isPlaying) return;
        const audio = ensureContext();
        if (!audio) return;
        const now = audio.currentTime;
        const notes = chords[chordIndex % chords.length];
        notes.forEach((freq, i) => {
          playChimeNote(freq, now + i * 0.32, 3.1, 0.11);
        });
        chordIndex++;
      }

      function toggleMusic() {
        ensureContext();
        isPlaying = !isPlaying;
        if (isPlaying) {
          scheduleChord();
          musicTimer = setInterval(scheduleChord, 3400);
        } else {
          clearInterval(musicTimer);
          musicTimer = null;
        }
        return isPlaying;
      }

      function playSfx(type) {
        const audio = ensureContext();
        if (!audio) return;
        const now = audio.currentTime;
        if (type === 'open') {
          playChimeNote(392.0, now, 0.9, 0.16);
          playChimeNote(523.25, now + 0.09, 1.1, 0.16);
          playChimeNote(659.25, now + 0.18, 1.3, 0.14);
        } else if (type === 'close') {
          playChimeNote(523.25, now, 0.5, 0.12);
          playChimeNote(392.0, now + 0.08, 0.7, 0.12);
        } else if (type === 'flip') {
          playChimeNote(587.33, now, 0.45, 0.11);
        } else if (type === 'bloom') {
          playChimeNote(440.0, now, 0.9, 0.13);
          playChimeNote(554.37, now + 0.1, 1.1, 0.13);
          playChimeNote(659.25, now + 0.2, 1.3, 0.13);
        }
      }

      return { toggleMusic, playSfx };
    })();

    /**
     * 2. FLOATING HEARTS & BOKEH PARTICLES CANVAS (Hero Section)
     */
    (function initParticles() {
      const canvas = document.getElementById('particles-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let width = 0;
      let height = 0;
      let particles = [];

      function resize() {
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
      }

      function createParticle() {
        const isHeart = Math.random() > 0.55;
        return {
          x: Math.random() * width,
          y: height + Math.random() * 100,
          size: isHeart ? Math.random() * 9 + 7 : Math.random() * 18 + 6,
          speedY: Math.random() * 0.65 + 0.28,
          speedX: (Math.random() - 0.5) * 0.45,
          opacity: Math.random() * 0.45 + 0.18,
          isHeart,
          hue: Math.random() > 0.5 ? '#ff9ebb' : '#d4a5a5',
          wobble: Math.random() * Math.PI * 2,
        };
      }

      function drawHeart(x, y, size, color, opacity) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size / 14, size / 14);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.bezierCurveTo(0, 0, -6, 0, -6, 4);
        ctx.bezierCurveTo(-6, 8, 0, 11, 0, 14);
        ctx.bezierCurveTo(0, 11, 6, 8, 6, 4);
        ctx.bezierCurveTo(6, 0, 0, 0, 0, 4);
        ctx.fill();
        ctx.restore();
      }

      function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.y -= p.speedY;
          p.wobble += 0.02;
          p.x += p.speedX + Math.sin(p.wobble) * 0.22;

          if (p.y < -30) {
            particles[i] = createParticle();
            continue;
          }

          if (p.isHeart) {
            drawHeart(p.x, p.y, p.size, p.hue, p.opacity);
          } else {
            ctx.save();
            ctx.globalAlpha = p.opacity * 0.55;
            const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            grad.addColorStop(1, 'rgba(255, 214, 224, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        requestAnimationFrame(animate);
      }

      window.addEventListener('resize', resize);
      resize();
      particles = Array.from({ length: 34 }, () => {
        const p = createParticle();
        p.y = Math.random() * height;
        return p;
      });
      animate();
    })();

    /**
     * 3. NAVIGATION, PROGRESS BAR, MOBILE MENU & BACK TO TOP
     */
    const progressBar = document.getElementById('progressBar');
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const musicToggle = document.getElementById('musicToggle');
    const iconMuted = document.getElementById('iconMuted');
    const iconPlaying = document.getElementById('iconPlaying');
    const sections = document.querySelectorAll('section');
    const navAnchors = document.querySelectorAll('.nav-links a, .mobile-menu a');

    function handleScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = `${progress}%`;

      navbar.classList.toggle('scrolled', scrollTop > 40);
      backToTop.classList.toggle('visible', scrollTop > 380);

      let currentId = 'hero';
      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.42) {
          currentId = sec.id;
        }
      });

      navAnchors.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
      });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Mobile drawer toggle
    hamburger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', open);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Music toggle
    musicToggle.addEventListener('click', () => {
      const playing = AudioEngine.toggleMusic();
      musicToggle.classList.toggle('playing', playing);
      iconMuted.style.display = playing ? 'none' : 'block';
      iconPlaying.style.display = playing ? 'block' : 'none';
    });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /**
     * 4. INTERSECTION OBSERVER — Scroll Reveal Animations
     */
    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    /**
     * 5. 3D ENVELOPE INTERACTION
     */
    const envelope = document.getElementById('envelope');
    const envelopeHint = document.getElementById('envelopeHint');
    const continueBtn = document.getElementById('continueBtn');

    function toggleEnvelope(forceState) {
      const isOpen = typeof forceState === 'boolean'
        ? envelope.classList.toggle('open', forceState)
        : envelope.classList.toggle('open');

      envelopeHint.textContent = isOpen
        ? 'Tap the envelope again to close it'
        : 'Tap the envelope to open it';

      AudioEngine.playSfx(isOpen ? 'open' : 'close');
    }

    envelope.addEventListener('click', (e) => {
      if (e.target.closest('#continueBtn')) return;
      toggleEnvelope();
    });

    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleEnvelope();
      }
    });

    continueBtn.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    /**
     * 6. MEMORIES HORIZONTAL SLIDER (Arrows, Dots, Touch Swipe)
     */
    const track = document.getElementById('sliderTrack');
    const slides = Array.from(track.children);
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    const dotsContainer = document.getElementById('sliderDots');
    const viewport = document.getElementById('sliderViewport');

    let currentSlide = 0;

    function getVisibleCount() {
      if (window.innerWidth <= 560) return 1;
      if (window.innerWidth <= 960) return 2;
      return 3;
    }

    function getMaxIndex() {
      return Math.max(0, slides.length - getVisibleCount());
    }

    function buildDots() {
      dotsContainer.innerHTML = '';
      const count = getMaxIndex() + 1;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('button');
        dot.className = 'slider-dot' + (i === currentSlide ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
      }
    }

    function updateSlider() {
      const max = getMaxIndex();
      if (currentSlide > max) currentSlide = max;
      const slideWidth = slides[0].getBoundingClientRect().width;
      const gap = 24;
      track.style.transform = `translateX(-${currentSlide * (slideWidth + gap)}px)`;

      Array.from(dotsContainer.children).forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentSlide);
      });
    }

    function goToSlide(index) {
      const max = getMaxIndex();
      currentSlide = Math.max(0, Math.min(index, max));
      updateSlider();
    }

    prevBtn.addEventListener('click', () => {
      goToSlide(currentSlide === 0 ? getMaxIndex() : currentSlide - 1);
    });

    nextBtn.addEventListener('click', () => {
      goToSlide(currentSlide >= getMaxIndex() ? 0 : currentSlide + 1);
    });

    // Touch Swipe Support
    let startX = 0;
    let isDragging = false;
    viewport.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) nextBtn.click();
        else prevBtn.click();
      }
      isDragging = false;
    });

    window.addEventListener('resize', () => {
      buildDots();
      updateSlider();
    });

    buildDots();
    updateSlider();

    /**
     * 7. INTERACTIVE FLIP CARDS (Section 5)
     */
    document.querySelectorAll('.flip-card').forEach((card) => {
      const flip = () => {
        card.classList.toggle('flipped');
        AudioEngine.playSfx('flip');
      };
      card.addEventListener('click', flip);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flip();
        }
      });
    });

    /**
     * 8. INTERACTIVE BLOOMING FLOWER (Section 6)
     */
    const flower = document.getElementById('flower');
    const bloomSection = document.getElementById('bloom');
    const bloomPrompt = document.getElementById('bloomPrompt');
    const bloomMsg = document.getElementById('bloomMsg');
    let bloomStage = 0;

    function spawnBloomBurst() {
      const emojis = ['🌸', '💗', '✨', '🌷', '🤍'];
      for (let i = 0; i < 12; i++) {
        const span = document.createElement('span');
        span.className = 'burst-particle';
        span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
        const dist = 90 + Math.random() * 110;
        span.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
        span.style.setProperty('--ty', `${Math.sin(angle) * dist - 30}px`);
        span.style.setProperty('--rot', `${(Math.random() - 0.5) * 140}deg`);
        flower.appendChild(span);
        setTimeout(() => span.remove(), 1450);
      }
    }

    function advanceBloom() {
      if (bloomStage >= 3) {
        bloomStage = 0;
        flower.classList.remove('stage-1', 'stage-2', 'stage-3');
        bloomSection.classList.remove('stage-1', 'stage-2', 'stage-3');
        bloomMsg.classList.remove('show');
        bloomPrompt.textContent = 'Tap the flower to let it bloom (0 / 3)';
        return;
      }

      bloomStage++;
      flower.classList.add(`stage-${bloomStage}`);
      bloomSection.classList.add(`stage-${bloomStage}`);
      spawnBloomBurst();
      AudioEngine.playSfx('bloom');

      if (bloomStage < 3) {
        bloomPrompt.textContent = `Keep tapping... (${bloomStage} / 3)`;
      } else {
        bloomPrompt.textContent = 'Fully bloomed ✨ (Tap to reset)';
        bloomMsg.classList.add('show');
      }
    }

    flower.addEventListener('click', advanceBloom);
    flower.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advanceBloom();
      }
    });

    /**
     * 9. FINAL SECTION BUTTONS
     */
    document.getElementById('readAgainBtn').addEventListener('click', () => {
      document.getElementById('message').scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('backToStartBtn').addEventListener('click', () => {
      toggleEnvelope(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });


function openCard() {
    if (isOpen) return;

    isOpen = true;

    envelopeScene.classList.add('is-open');
    body.classList.add('card-open');

    setTimeout(() => {
        if (isOpen && !hasTypedOnce) {
            hasTypedOnce = true;
            startTypewriter();
        }
    }, 900);
}

function closeCard() {
    if (!isOpen) return;

    isOpen = false;

    envelopeScene.classList.remove('is-open');
    body.classList.remove('card-open');

    setTimeout(() => {
        if (!isOpen) {
            goToPage(0);
        }
    }, 650);
}

// Click envelope to open or close
envelopeScene.addEventListener('click', (e) => {

    // Navigation buttons should not close the letter
    if (e.target.closest('.letter-nav')) return;

    if (isOpen) {
        closeCard();
    } else {
        openCard();
    }
});

// Keyboard support
envelopeScene.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();

        if (isOpen) {
            closeCard();
        } else {
            openCard();
        }
    }
});
