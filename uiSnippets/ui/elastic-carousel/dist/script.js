const CAROUSEL_CONFIG = {
  // Cinematic Entry Animation
  introEnabled: true,
  introItemWidth: 24,       // Miniature card width in px (10–30px)
  introItemGap: 10,         // Gap between miniature items in px
  introRevealDuration: 0.65,// Each mini item's entrance duration
  introStagger: 0.075,      // Left-to-right stagger delay between items
  introHold: 0.28,          // Poised pause once all items are on screen
  introZoomDuration: 1.35,  // Expansion duration into full carousel

  // Elastic Spring Physics
  stiffness: 0.075,
  damping: 0.50,
  dragFollow: 0.28,
  dragMultiplier: 1.15,
  throwPower: 16,
  maxThrowSlides: 6,
  minFlickVelocity: 0.018,
  wheelSensitivity: 0.0022,

  // Dynamic Gap
  baseGap: 16,
  dragGapBoost: 20,
  maxExtraGap: 50,
  gapVelocityScale: 600,
  gapLerp: 0.14,

  // Horizontal Motion Blur
  maxBlur: 28,
  blurVelocityScale: 150,
  blurLerp: 0.20,

  // Smooth Text Transition (GSAP)
  textEnterDuration: 0.72,
  textExitDuration: 0.48,
  textEnterEase: 'expo.out',
  textExitEase: 'power3.out',

  // Initial Slide
  initialIndex: 1,

  // Slides (Pexels)
  items: [
    {
      title: 'Santorini Coast',
      image: 'https://images.pexels.com/photos/1285625/pexels-photo-1285625.jpeg?auto=compress&cs=tinysrgb&w=900'
    },
    {
      title: 'Golden Hour',
      image: 'https://images.pexels.com/photos/37692654/pexels-photo-37692654.jpeg?auto=compress&cs=tinysrgb&w=900'
    },
    {
      title: 'Turquoise Cove',
      image: 'https://images.pexels.com/photos/38238/maldives-ile-beach-sun-38238.jpeg?auto=compress&cs=tinysrgb&w=900'
    },
    {
      title: 'Alpine Mirror',
      image: 'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg?auto=compress&cs=tinysrgb&w=900'
    },
    {
      title: 'Highland Ridge',
      image: 'https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=900'
    },
    {
      title: 'Alpenglow Dusk',
      image: 'https://images.pexels.com/photos/8738528/pexels-photo-8738528.jpeg?auto=compress&cs=tinysrgb&w=900'
    },
    {
      title: 'Pacific Drift',
      image: 'https://images.pexels.com/photos/2114206/pexels-photo-2114206.jpeg?auto=compress&cs=tinysrgb&w=900'
    },
    {
      title: 'Misty Summit',
      image: 'https://images.pexels.com/photos/691668/pexels-photo-691668.jpeg?auto=compress&cs=tinysrgb&w=900'
    }
  ]
};

class ElasticCarousel {
  constructor(config) {
    this.config = config;
    this.items = config.items;
    this.count = this.items.length;

    // DOM Elements
    this.viewport = document.getElementById('carouselViewport');
    this.track = document.getElementById('carouselTrack');
    this.titleMask = document.getElementById('titleMask');
    this.footer = document.getElementById('carouselFooter');
    this.counterCurrent = document.getElementById('counterCurrent');
    this.counterTotal = document.getElementById('counterTotal');
    this.blurNode = document.getElementById('motion-blur-node');

    // Infinite Physics State
    const startIdx = this.wrapIndex(config.initialIndex);
    this.activeIndex = -1;
    this.currentPos = startIdx;
    this.targetPos = startIdx;
    this.velocity = 0;

    // Pointer Velocity State
    this.isIntroPlaying = false;
    this.isDragging = false;
    this.dragLastX = 0;
    this.dragLastTime = 0;
    this.dragDistance = 0;
    this.flickVelocity = 0;

    // Visual State
    this.cardWidth = 0;
    this.currentGap = config.baseGap;
    this.currentBlur = 0;
    this.blurActive = false;

    // Loop State
    this.wheelTimeout = null;
    this.rafId = null;
    this.lastFrameTime = 0;

    this.init();
  }

  init() {
    this.buildDOM();
    this.measure();
    this.bindEvents();

    if (this.config.introEnabled) {
      this.playIntro();
    } else {
      gsap.set(this.footer, { opacity: 1 });
      this.setActiveIndex(this.wrapIndex(Math.round(this.currentPos)), true);
      this.render();
    }
  }

  buildDOM() {
    this.counterTotal.textContent = this.formatNumber(this.count);

    const fragment = document.createDocumentFragment();
    this.cards = this.items.map((item, idx) => {
      const card = document.createElement('div');
      card.className = 'carousel-item';
      card.dataset.index = idx;

      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title;
      img.draggable = false;
      img.loading = 'eager';

      card.appendChild(img);
      fragment.appendChild(card);
      return card;
    });

    this.track.appendChild(fragment);
  }

  measure() {
    if (this.cards.length) {
      this.cardWidth = this.cards[0].offsetWidth;
    }
  }

  playIntro() {
    this.isIntroPlaying = true;
    this.viewport.classList.add('is-intro');

    const {
      introItemWidth,
      introItemGap,
      introRevealDuration,
      introStagger,
      introHold,
      introZoomDuration,
      baseGap
    } = this.config;

    const halfCard = this.cardWidth / 2;
    const halfCount = this.count / 2;
    const stride = this.cardWidth + baseGap;
    const miniScale = introItemWidth / this.cardWidth;
    const miniStride = introItemWidth + introItemGap;

    // Order cards left-to-right matching their exact final infinite-carousel slots
    const ordered = this.cards
      .map((card, i) => {
        const wrappedDiff = this.wrapMod(i - this.currentPos + halfCount, this.count) - halfCount;
        return {
          card,
          img: card.querySelector('img'),
          wrappedDiff,
          finalX: wrappedDiff * stride - halfCard
        };
      })
      .sort((a, b) => a.wrappedDiff - b.wrappedDiff);

    // Compute centered horizontal mini-strip positions
    const stripOffset = (this.count - 1) / 2;
    ordered.forEach((entry, orderIdx) => {
      entry.miniX = (orderIdx - stripOffset) * miniStride - halfCard;
    });

    // Set initial hidden state (shifted slightly left & scaled down)
    ordered.forEach((entry) => {
      gsap.set(entry.card, {
        x: entry.miniX - 24,
        yPercent: -50,
        scale: miniScale * 0.72,
        opacity: 0,
        transformOrigin: '50% 50%'
      });
      gsap.set(entry.img, { scale: 1.35 });
    });

    gsap.set(this.footer, { opacity: 0, y: 14 });

    const tl = gsap.timeline({
      delay: 0.15,
      onComplete: () => {
        gsap.set(this.cards, { clearProps: 'transform,opacity' });
        gsap.set(ordered.map((o) => o.img), { clearProps: 'transform' });
        this.isIntroPlaying = false;
        this.viewport.classList.remove('is-intro');
        this.render();
      }
    });

    // Phase 1: Staggered left-to-right miniature strip reveal
    ordered.forEach((entry, orderIdx) => {
      tl.to(
        entry.card,
        {
          x: entry.miniX,
          scale: miniScale,
          opacity: 1,
          duration: introRevealDuration,
          ease: 'power3.out'
        },
        orderIdx * introStagger
      );
    });

    // Phase 2: Cinematic zoom-in from miniature strip to full carousel positions
    const zoomStart = tl.duration() + introHold;
    ordered.forEach((entry) => {
      // Subtle center-outward wave makes the expansion feel sculptural
      const distFromCenter = Math.abs(entry.wrappedDiff);
      const waveDelay = distFromCenter * 0.022;

      tl.to(
        entry.card,
        {
          x: entry.finalX,
          scale: 1,
          duration: introZoomDuration,
          ease: 'expo.inOut'
        },
        zoomStart + waveDelay
      );

      // Subtle inner image settle while card expands
      tl.to(
        entry.img,
        {
          scale: 1,
          duration: introZoomDuration * 1.12,
          ease: 'expo.out'
        },
        zoomStart + waveDelay + 0.08
      );
    });

    // Phase 3: Reveal title & counter as cards lock into place
    const textRevealTime = zoomStart + introZoomDuration * 0.62;
    tl.add(() => {
      this.setActiveIndex(this.wrapIndex(Math.round(this.currentPos)), false);
    }, textRevealTime);

    tl.to(
      this.footer,
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'expo.out',
        clearProps: 'transform'
      },
      textRevealTime + 0.06
    );
  }

  bindEvents() {
    this.viewport.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    this.viewport.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('resize', this.onResize);
  }

  onPointerDown = (e) => {
    if (this.isIntroPlaying) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    this.isDragging = true;
    this.dragLastX = e.clientX;
    this.dragLastTime = performance.now();
    this.dragDistance = 0;
    this.flickVelocity = 0;
    this.targetPos = this.currentPos;
    this.viewport.classList.add('is-dragging');
    clearTimeout(this.wheelTimeout);
    this.wake();
  };

  onPointerMove = (e) => {
    if (!this.isDragging) return;

    const now = performance.now();
    const dt = Math.max(now - this.dragLastTime, 4);
    const deltaX = e.clientX - this.dragLastX;

    this.dragLastX = e.clientX;
    this.dragLastTime = now;
    this.dragDistance += Math.abs(deltaX);

    const stride = this.cardWidth + this.config.baseGap;
    const deltaIndex = (-deltaX / stride) * this.config.dragMultiplier;

    const instantVel = (deltaIndex / dt) * 16.67;
    this.flickVelocity = this.flickVelocity * 0.55 + instantVel * 0.45;

    this.targetPos += deltaIndex;
    this.wake();
  };

  onPointerUp = (e) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.viewport.classList.remove('is-dragging');

    if (this.dragDistance < 6) {
      const card = e.target.closest('.carousel-item');
      if (card) {
        this.goToShortest(Number(card.dataset.index));
        return;
      }
    }

    const timeSinceLastMove = performance.now() - this.dragLastTime;
    const effectiveFlick = timeSinceLastMove > 90 ? 0 : this.flickVelocity;
    const { throwPower, maxThrowSlides, minFlickVelocity } = this.config;

    if (Math.abs(effectiveFlick) > minFlickVelocity) {
      let rawThrow = effectiveFlick * throwPower;
      if (Math.abs(rawThrow) < 0.65) {
        rawThrow = Math.sign(effectiveFlick) * 0.85;
      }
      const clampedThrow = this.clamp(rawThrow, -maxThrowSlides, maxThrowSlides);
      this.targetPos = Math.round(this.currentPos + clampedThrow);
      this.velocity = this.clamp(effectiveFlick * 0.9, -0.75, 0.75);
    } else {
      this.targetPos = Math.round(this.targetPos);
    }

    this.wake();
  };

  onWheel = (e) => {
    if (this.isIntroPlaying) return;
    e.preventDefault();

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    this.targetPos += delta * this.config.wheelSensitivity;
    this.wake();

    clearTimeout(this.wheelTimeout);
    this.wheelTimeout = setTimeout(() => {
      const projected = this.targetPos + this.velocity * 2.5;
      this.targetPos = Math.round(projected);
      this.wake();
    }, 110);
  };

  onKeyDown = (e) => {
    if (this.isIntroPlaying) return;
    if (e.key === 'ArrowRight') {
      this.targetPos = Math.round(this.targetPos) + 1;
      this.wake();
    } else if (e.key === 'ArrowLeft') {
      this.targetPos = Math.round(this.targetPos) - 1;
      this.wake();
    }
  };

  onResize = () => {
    this.measure();
    if (!this.isIntroPlaying) {
      this.render();
    }
  };

  goToShortest(targetIndex) {
    const base = Math.round(this.currentPos);
    const currentWrapped = this.wrapIndex(base);
    const half = this.count / 2;
    const diff = this.wrapMod(targetIndex - currentWrapped + half, this.count) - half;
    this.targetPos = base + diff;
    this.wake();
  }

  wake() {
    if (!this.rafId && !this.isIntroPlaying) {
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  tick = (now) => {
    const dt = this.clamp((now - this.lastFrameTime) / 16.667, 0.5, 2.0);
    this.lastFrameTime = now;

    const {
      stiffness,
      damping,
      dragFollow,
      baseGap,
      dragGapBoost,
      maxExtraGap,
      gapVelocityScale,
      gapLerp,
      maxBlur,
      blurVelocityScale,
      blurLerp
    } = this.config;

    // 1. Elastic Physics
    if (this.isDragging) {
      const prevPos = this.currentPos;
      const alpha = 1 - Math.pow(1 - dragFollow, dt);
      this.currentPos += (this.targetPos - this.currentPos) * alpha;
      this.velocity = (this.currentPos - prevPos) / dt;
    } else {
      const force = (this.targetPos - this.currentPos) * stiffness;
      this.velocity = (this.velocity + force * dt) * Math.pow(damping, dt);
      this.currentPos += this.velocity * dt;
    }

    const speed = Math.abs(this.velocity);

    // 2. Dynamic Gap
    const velocityGap = Math.min(speed * gapVelocityScale, maxExtraGap);
    const targetGap = baseGap + velocityGap + (this.isDragging ? dragGapBoost : 0);
    this.currentGap += (targetGap - this.currentGap) * (1 - Math.pow(1 - gapLerp, dt));

    // 3. Directional Horizontal Motion Blur
    const targetBlur = Math.min(speed * blurVelocityScale, maxBlur);
    this.currentBlur += (targetBlur - this.currentBlur) * (1 - Math.pow(1 - blurLerp, dt));

    // 4. Update Active Title & Counter
    const nearest = this.wrapIndex(Math.round(this.currentPos));
    if (nearest !== this.activeIndex) {
      this.setActiveIndex(nearest);
    }

    // 5. Render Frame
    this.render();

    // 6. Idle Sleep
    const isSettled =
      !this.isDragging &&
      Math.abs(this.targetPos - this.currentPos) < 0.0005 &&
      speed < 0.0005 &&
      Math.abs(this.currentGap - baseGap) < 0.1 &&
      this.currentBlur < 0.08;

    if (isSettled) {
      this.currentPos = this.targetPos;
      this.velocity = 0;
      this.currentGap = baseGap;
      this.currentBlur = 0;
      this.render();
      this.rafId = null;
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  render() {
    const stride = this.cardWidth + this.currentGap;
    const halfCard = this.cardWidth / 2;
    const halfCount = this.count / 2;

    for (let i = 0; i < this.count; i++) {
      const wrappedDiff = this.wrapMod(i - this.currentPos + halfCount, this.count) - halfCount;
      const x = wrappedDiff * stride - halfCard;
      this.cards[i].style.transform = `translate3d(${x.toFixed(2)}px, -50%, 0)`;
    }

    if (this.currentBlur > 0.15) {
      if (!this.blurActive) {
        this.track.style.filter = 'url(#motion-blur)';
        this.blurActive = true;
      }
      this.blurNode.setAttribute('stdDeviation', `${this.currentBlur.toFixed(2)} 0`);
    } else if (this.blurActive) {
      this.blurNode.setAttribute('stdDeviation', '0 0');
      this.track.style.filter = 'none';
      this.blurActive = false;
    }
  }

  setActiveIndex(index, immediate = false) {
    this.activeIndex = index;
    this.animateMaskedText(this.titleMask, this.items[index].title, 'title-item', immediate);
    this.animateMaskedText(this.counterCurrent, this.formatNumber(index + 1), 'counter-digit', immediate);
  }

  animateMaskedText(container, text, className, immediate) {
    const exitingNodes = container.querySelectorAll(`.${className}.is-exiting`);
    exitingNodes.forEach((node) => {
      gsap.killTweensOf(node);
      gsap.to(node, {
        yPercent: -120,
        opacity: 0,
        duration: 0.18,
        ease: 'power2.out',
        onComplete: () => node.remove()
      });
    });

    const prev = container.querySelector(`.${className}:not(.is-exiting)`);
    const next = document.createElement('span');
    next.className = className;
    next.textContent = text;
    container.appendChild(next);

    if (immediate) {
      if (prev) prev.remove();
      return;
    }

    const { textEnterDuration, textExitDuration, textEnterEase, textExitEase } = this.config;

    if (prev) {
      prev.classList.add('is-exiting');
      gsap.killTweensOf(prev);
      gsap.to(prev, {
        yPercent: -105,
        opacity: 0,
        filter: 'blur(4px)',
        duration: textExitDuration,
        ease: textExitEase,
        onComplete: () => prev.remove()
      });
    }

    gsap.fromTo(
      next,
      {
        yPercent: 105,
        opacity: 0,
        filter: 'blur(4px)'
      },
      {
        yPercent: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: textEnterDuration,
        ease: textEnterEase,
        clearProps: 'filter'
      }
    );
  }

  wrapMod(val, mod) {
    return ((val % mod) + mod) % mod;
  }

  wrapIndex(index) {
    return this.wrapMod(index, this.count);
  }

  formatNumber(n) {
    return String(n).padStart(2, '0');
  }

  clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
}

new ElasticCarousel(CAROUSEL_CONFIG);