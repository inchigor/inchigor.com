/* ==========================================================================
   inchigor — home page v4
   Vanilla JS. Each feature is an independent init block.
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const params = new URLSearchParams(location.search);
  const motionOff = params.get('motion') === 'off';
  if (motionOff) root.classList.add('motion-off');

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     [FEATURE: LIGHT SWITCH + NIGHT THEME]
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'inchigor-theme';
  const themeMeta = $('#theme-color');
  const themeButtons = $$('[data-theme-toggle]');
  let currentTheme = root.dataset.theme === 'night' ? 'night' : 'day';
  let themeTransitionRunning = false;

  function syncThemeUI() {
    root.style.colorScheme = currentTheme === 'night' ? 'dark' : 'light';
    if (themeMeta) themeMeta.setAttribute('content', currentTheme === 'night' ? '#141123' : '#efefe9');
    themeButtons.forEach((button) => {
      const isNight = currentTheme === 'night';
      button.setAttribute('aria-pressed', String(isNight));
      const state = button.querySelector('.theme-state');
      if (state) {
        state.textContent = isNight ? 'off' : 'on';
        // Keep the visible "Lights on/off" text inside the accessible name.
        button.setAttribute('aria-label', isNight ? 'Lights off — turn on' : 'Lights on — turn off');
      } else {
        button.setAttribute('aria-label', isNight ? 'Turn the lights on' : 'Turn the lights off');
      }
    });
  }

  function applyTheme(next) {
    currentTheme = next;
    root.dataset.theme = next;
    syncThemeUI();
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  }

  function toggleTheme(button, event) {
    const next = currentTheme === 'night' ? 'day' : 'night';
    const rect = button ? button.getBoundingClientRect() : null;
    const x = event && event.clientX ? event.clientX : (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const y = event && event.clientY ? event.clientY : (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);
    root.style.setProperty('--tx', `${x}px`);
    root.style.setProperty('--ty', `${y}px`);

    if (button) {
      button.classList.remove('pulled');
      // restart the small physical click animation
      void button.offsetWidth;
      button.classList.add('pulled');
    }

    const dialogOpen = Boolean(document.querySelector('dialog[open]'));
    if (!themeTransitionRunning && !dialogOpen && document.startViewTransition && !reduced && !motionOff) {
      themeTransitionRunning = true;
      const transition = document.startViewTransition(() => applyTheme(next));
      transition.finished.finally(() => { themeTransitionRunning = false; });
    } else {
      applyTheme(next);
    }
  }

  syncThemeUI();
  themeButtons.forEach((button) => {
    button.addEventListener('click', (event) => toggleTheme(button, event));
  });

  /* ------------------------------------------------------------------------
     MOBILE MENU
     ------------------------------------------------------------------------ */
  const menu = $('#mobile-menu');
  const menuOpen = $('#menu-open');
  const menuClose = $('#menu-close');
  if (menu && menuOpen) {
    const openMenu = () => {
      if (!menu.open) menu.showModal();
      menuOpen.setAttribute('aria-expanded', 'true');
      if (menuClose) menuClose.focus();
    };
    const closeMenu = () => { if (menu.open) menu.close(); };
    menuOpen.addEventListener('click', openMenu);
    if (menuClose) menuClose.addEventListener('click', closeMenu);
    menu.addEventListener('click', (event) => { if (event.target === menu) closeMenu(); });
    menu.addEventListener('close', () => menuOpen.setAttribute('aria-expanded', 'false'));
    $$('a', menu).forEach((link) => link.addEventListener('click', closeMenu));
  }

  /* ------------------------------------------------------------------------
     [FEATURE: HEADLINE NOISE]
     ------------------------------------------------------------------------ */
  const noiseLine = $('[data-noise-line]');
  const noiseRun = $('[data-scramble]');
  if (noiseRun && !reduced && !motionOff) {
    const text = noiseRun.textContent;
    const glyphPool = ['▚', '▞', '░', '▒', '▓', '#', '%', '&', '@', '/', '\\', '|', '<', '>', '+', '=', '*'];
    const parts = [];
    noiseRun.textContent = '';

    [...text].forEach((character) => {
      const wrapper = document.createElement('span');
      wrapper.className = 'ch';
      const real = document.createElement('span');
      real.className = 'real';
      real.textContent = character === ' ' ? '\u00a0' : character;
      wrapper.dataset.glyph = character === ' ' ? '' : '•';
      wrapper.append(real);
      noiseRun.append(wrapper);
      parts.push({ wrapper, isSpace: character === ' ' });
    });

    const start = performance.now();
    const total = 1080;
    const tick = (now) => {
      const elapsed = now - start;
      parts.forEach((part, index) => {
        if (part.isSpace) return;
        const settleAt = 170 + index * 36;
        if (elapsed < settleAt) {
          part.wrapper.classList.add('is-noisy');
          if (Math.random() < 0.55) {
            part.wrapper.dataset.glyph = glyphPool[(Math.random() * glyphPool.length) | 0];
          }
        } else {
          part.wrapper.classList.remove('is-noisy');
        }
      });
      if (elapsed < total) {
        requestAnimationFrame(tick);
      } else {
        parts.forEach((part) => part.wrapper.classList.remove('is-noisy'));
      }
    };
    requestAnimationFrame(tick);
  }

  if (noiseLine && finePointer && !reduced && !motionOff) {
    noiseLine.addEventListener('pointermove', (event) => {
      const rect = noiseLine.getBoundingClientRect();
      noiseLine.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      noiseLine.style.setProperty('--my', `${event.clientY - rect.top}px`);
      noiseLine.classList.add('hovering');
    });
    noiseLine.addEventListener('pointerleave', () => {
      noiseLine.classList.remove('hovering');
      noiseLine.style.setProperty('--mx', '50%');
      noiseLine.style.setProperty('--my', '50%');
    });
  }

  /* ------------------------------------------------------------------------
     HERO DESK TABS
     ------------------------------------------------------------------------ */
  const desk = $('#desk-window');
  if (desk) {
    const modes = {
      privacy: {
        label: '01 / PRIVACY',
        fact: 'No trackers. No cookies.',
        caption: 'Keep what matters yours.',
        time: 0,
      },
      hosting: {
        label: '02 / SELF-HOSTING',
        fact: 'Small tools, self-hosted.',
        caption: 'Run things your way.',
        time: 5.75,
      },
      open: {
        label: '03 / OPEN SOURCE',
        fact: 'Flow Notes MIT · PillLog GPL-3.0',
        caption: 'Know what is inside.',
        time: 11.75,
      },
    };
    const modeLabel = $('#desk-mode-label');
    const modeFact = $('#desk-mode-fact');
    const caption = $('#desk-caption');
    const tabs = $$('[data-desk-mode]');

    tabs.forEach((button) => {
      button.addEventListener('click', () => {
        const mode = button.dataset.deskMode;
        const data = modes[mode];
        if (!data) return;
        desk.dataset.mode = mode;
        if (modeLabel) modeLabel.textContent = data.label;
        if (modeFact) modeFact.textContent = data.fact;
        if (caption) caption.textContent = data.caption;
        tabs.forEach((tab) => {
          const active = tab === button;
          tab.classList.toggle('active', active);
          tab.setAttribute('aria-pressed', String(active));
        });
        const promoVideo = $('.promo-video', desk);
        if (promoVideo && typeof data.time === 'number') {
          const seekAndPlay = () => {
            try { promoVideo.currentTime = data.time; } catch (e) {}
            if (!reduced && !motionOff) {
              const playPromise = promoVideo.play();
              if (playPromise && playPromise.catch) playPromise.catch(() => {});
            }
          };
          if (promoVideo.readyState >= 1) seekAndPlay();
          else promoVideo.addEventListener('loadedmetadata', seekAndPlay, { once: true });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     DRAGGABLE STICKERS
     ------------------------------------------------------------------------ */
  if (finePointer || window.matchMedia('(pointer: coarse)').matches) {
    $$('[data-sticker]').forEach((sticker) => {
      let drag = null;
      sticker.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        const parent = sticker.offsetParent;
        if (!parent) return;
        drag = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          left: sticker.offsetLeft,
          top: sticker.offsetTop,
          width: sticker.offsetWidth,
          height: sticker.offsetHeight,
          parentWidth: parent.clientWidth,
          parentHeight: parent.clientHeight,
        };
        sticker.setPointerCapture(event.pointerId);
        sticker.classList.add('dragging');
        event.preventDefault();
      });
      sticker.addEventListener('pointermove', (event) => {
        if (!drag || event.pointerId !== drag.pointerId) return;
        const nextLeft = drag.left + (event.clientX - drag.startX);
        const nextTop = drag.top + (event.clientY - drag.startY);
        const left = Math.max(-12, Math.min(drag.parentWidth - drag.width + 12, nextLeft));
        const top = Math.max(-12, Math.min(drag.parentHeight - drag.height + 12, nextTop));
        sticker.style.left = `${left}px`;
        sticker.style.top = `${top}px`;
        sticker.style.right = 'auto';
        sticker.style.bottom = 'auto';
      });
      const endDrag = (event) => {
        if (!drag) return;
        drag = null;
        sticker.classList.remove('dragging');
        try { sticker.releasePointerCapture(event.pointerId); } catch (e) {}
      };
      sticker.addEventListener('pointerup', endDrag);
      sticker.addEventListener('pointercancel', endDrag);
    });
  }

  /* ------------------------------------------------------------------------
     [FEATURE: RADAR]
     ------------------------------------------------------------------------ */
  const scope = $('#radar-scope');
  const radarDetail = $('#radar-detail');
  if (scope && radarDetail) {
    const tools = {
      sure: {
        kicker: 'CONTACT 01 / FINANCE',
        name: 'Sure',
        repo: 'we-promise/sure',
        desc: 'Self-hosted personal finance to keep everyday spending and accounts in order.',
        href: 'https://github.com/we-promise/sure',
        rel: 'noreferrer',
        linkLabel: 'Open repository',
      },
      host: {
        kicker: 'CONTACT 02 / INFRA · REFERRAL',
        name: 'HostVDS',
        repo: 'hostvds.com',
        desc: 'The VPS provider behind this site and several of my self-hosted services.',
        href: 'https://hostvds.com/?affiliate_uuid=eae39da2-607d-4992-b7a8-7f5068ff5d32',
        rel: 'noopener noreferrer sponsored',
        linkLabel: 'Open website',
      },
      top: {
        kicker: 'CONTACT 03 / MAINTENANCE',
        name: 'topgrade',
        repo: 'topgrade-rs/topgrade',
        desc: 'A single command to keep much of a local toolchain up to date.',
        href: 'https://github.com/topgrade-rs/topgrade',
        rel: 'noreferrer',
        linkLabel: 'Open repository',
      },
      gym: {
        kicker: 'CONTACT 04 / FITNESS',
        name: 'openGym',
        repo: 'DuarteSantos8/openGym',
        desc: 'Open-source gym and body-weight tracker for iPhone, Apple Watch and Android, self-hostable.',
        href: 'https://github.com/DuarteSantos8/openGym',
        rel: 'noreferrer',
        linkLabel: 'Open repository',
      },
      obtain: {
        kicker: 'CONTACT 05 / ANDROID',
        name: 'ObtainX',
        repo: 'bikram-agarwal/ObtainX',
        desc: 'Android app updates straight from the source, installed any way you want.',
        href: 'https://github.com/bikram-agarwal/ObtainX',
        rel: 'noreferrer',
        linkLabel: 'Open repository',
      },
      opencode: {
        kicker: 'CONTACT 06 / DEV TOOLS',
        name: 'opencode',
        repo: 'anomalyco/opencode',
        desc: 'The open source coding agent.',
        href: 'https://github.com/anomalyco/opencode',
        rel: 'noreferrer',
        linkLabel: 'Open repository',
      },
      foss: {
        kicker: 'CONTACT 07 / ANDROID · DIRECTORY',
        name: 'foss-apps',
        repo: 'albertomosconi/foss-apps',
        desc: 'A curated list of 100+ open source Android apps.',
        href: 'https://github.com/albertomosconi/foss-apps',
        rel: 'noreferrer',
        linkLabel: 'Open repository',
      },
    };

    const detailKicker = $('#detail-kicker');
    const detailName = $('#detail-name');
    const detailRepo = $('#detail-repo');
    const detailDesc = $('#detail-desc');
    const detailLink = $('#detail-link');
    const detailLinkText = $('#detail-link-text');
    const contactButtons = $$('.radar-contact');
    const blips = $$('.blip', scope);

    const renderDetail = (tool) => {
      if (detailKicker) detailKicker.textContent = tool.kicker;
      if (detailName) detailName.textContent = tool.name;
      if (detailRepo) detailRepo.textContent = tool.repo;
      if (detailDesc) detailDesc.textContent = tool.desc;
      if (detailLink) {
        detailLink.href = tool.href;
        detailLink.rel = tool.rel;
      }
      if (detailLinkText) detailLinkText.textContent = tool.linkLabel;
      radarDetail.classList.remove('swap');
      void radarDetail.offsetWidth;
      radarDetail.classList.add('swap');
    };

    const setActive = (id) => {
      const tool = tools[id];
      if (!tool) return;
      renderDetail(tool);
      contactButtons.forEach((button) => {
        const active = button.dataset.tool === id;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      blips.forEach((blip) => {
        blip.classList.toggle('is-active', blip.dataset.tool === id);
      });
    };

    contactButtons.forEach((button) => {
      const id = button.dataset.tool;
      button.addEventListener('click', () => setActive(id));
      button.addEventListener('pointerenter', () => setActive(id));
      button.addEventListener('focus', () => setActive(id));
    });

    blips.forEach((blip) => {
      const id = blip.dataset.tool;
      blip.addEventListener('pointerenter', () => setActive(id));
      blip.addEventListener('focus', () => {
        setActive(id);
        scope.classList.add('paused');
      });
      blip.addEventListener('blur', () => {
        if (!scope.contains(document.activeElement)) scope.classList.remove('paused');
      });
    });

    setActive('sure');

    scope.addEventListener('pointerenter', () => scope.classList.add('paused'));
    scope.addEventListener('pointerleave', () => {
      if (!scope.contains(document.activeElement)) scope.classList.remove('paused');
    });
    scope.addEventListener('focusout', (event) => {
      if (!scope.contains(event.relatedTarget)) scope.classList.remove('paused');
    });
  }

  /* ------------------------------------------------------------------------
     [FEATURE: MAGNETIC ARROWS]
     ------------------------------------------------------------------------ */
  if (finePointer && !reduced && !motionOff) {
    $$('[data-magnetic]').forEach((element) => {
      let frame = 0;
      element.addEventListener('pointermove', (event) => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect();
          const x = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
          const y = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
          const strength = 5;
          element.style.transform = `translate(${Math.max(-1, Math.min(1, x)) * strength}px, ${Math.max(-1, Math.min(1, y)) * strength}px)`;
          frame = 0;
        });
      });
      element.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        element.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     [FEATURE: VU METER + SCROLLSPY]
     ------------------------------------------------------------------------ */
  const vuTrack = $('#vu-track');
  const vuLabel = $('#vu-label');
  const toTop = $('[data-to-top]');
  const spySections = $$('[data-spy]');
  const navLinks = $$('.nav-links a');
  const sectionLabels = {
    top: '01 · HERO',
    about: '02 · ABOUT',
    projects: '03 · PROJECTS',
    stack: '04 · STACK',
    radar: '05 · RADAR',
    elsewhere: '06 · ELSEWHERE',
  };
  const vuBars = [];

  if (vuTrack) {
    for (let i = 0; i < 20; i += 1) {
      const bar = document.createElement('i');
      vuTrack.append(bar);
      vuBars.push(bar);
    }
  }

  let spyFrame = 0;
  let activeSection = 'top';

  const updateScrollUI = () => {
    const scrollY = window.scrollY || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;
    const filled = Math.round(progress * vuBars.length);
    vuBars.forEach((bar, index) => bar.classList.toggle('on', index < filled));

    let nextSection = 'top';
    spySections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.36) {
        nextSection = section.id;
      }
    });
    if (nextSection !== activeSection) {
      activeSection = nextSection;
      if (vuLabel) vuLabel.textContent = sectionLabels[nextSection] || '';
    }
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${nextSection}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    if (toTop) toTop.classList.toggle('show', scrollY > 640);
    spyFrame = 0;
  };

  const requestScrollUI = () => {
    if (!spyFrame) spyFrame = requestAnimationFrame(updateScrollUI);
  };

  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);
  updateScrollUI();

  if (toTop) {
    toTop.addEventListener('click', (event) => {
      event.preventDefault();
      const top = document.getElementById('top');
      if (top) top.setAttribute('tabindex', '-1');
      window.scrollTo({ top: 0, behavior: reduced || motionOff ? 'auto' : 'smooth' });
      if (top) top.focus({ preventScroll: true });
    });
  }

  /* ------------------------------------------------------------------------
     [FEATURE: QR DIALOG]
     ------------------------------------------------------------------------ */
  const qrDialog = $('#qr-modal');
  if (qrDialog) {
    const qrTitle = $('#qr-title');
    const qrAddress = $('#qr-address');
    const qrNote = $('#qr-note');
    const qrClose = $('#qr-close');
    const qrData = {
      lightning: {
        title: 'Lightning',
        address: 'igor@cake.cash',
        note: 'LNURL-pay QR',
      },
      monero: {
        title: 'Monero',
        address: '82zyBcrgFjtTrVGve9YJ7x74aikYK3y7qPxmRqAr2vmfeYhscTJiwJRA8nSwV49ubJdjg6Kj5wUV5W4qKSJrLRKxQvf3aHV',
        note: 'Public tip subaddress',
      },
    };

    $$('[data-qr]').forEach((button) => {
      button.addEventListener('click', () => {
        const data = qrData[button.dataset.qr];
        if (!data) return;
        $$('[data-qr-code]', qrDialog).forEach((code) => {
          code.hidden = code.dataset.qrCode !== button.dataset.qr;
        });
        if (qrTitle) qrTitle.textContent = data.title;
        if (qrAddress) qrAddress.textContent = data.address;
        if (qrNote) qrNote.textContent = data.note;
        if (!qrDialog.open) qrDialog.showModal();
        if (qrClose) qrClose.focus();
      });
    });

    if (qrClose) qrClose.addEventListener('click', () => qrDialog.close());
    qrDialog.addEventListener('click', (event) => {
      if (event.target === qrDialog) qrDialog.close();
    });
  }

  /* ------------------------------------------------------------------------
     COPY BUTTONS
     ------------------------------------------------------------------------ */
  const copyStatus = $('#copy-status');
  const copyTimers = new WeakMap();

  async function writeToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      area.remove();
      return ok;
    }
  }

  $$('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const label = button.querySelector('.copy-label') || button;
      if (!button.dataset.originalLabel) button.dataset.originalLabel = label.textContent;
      const ok = await writeToClipboard(button.dataset.copy || '');
      label.textContent = ok ? 'Copied' : 'Failed';
      button.classList.toggle('copied', ok);
      if (copyStatus) copyStatus.textContent = ok
        ? `${button.dataset.copyName || 'Address'} copied`
        : `${button.dataset.copyName || 'Address'} could not be copied`;

      const previousTimer = copyTimers.get(button);
      if (previousTimer) clearTimeout(previousTimer);
      const timer = setTimeout(() => {
        label.textContent = button.dataset.originalLabel;
        button.classList.remove('copied');
        if (copyStatus) copyStatus.textContent = '';
      }, 1800);
      copyTimers.set(button, timer);
    });
  });

  /* ------------------------------------------------------------------------
     [FEATURE: X-RAY / INSPECT]
     ------------------------------------------------------------------------ */
  const xrayPanel = $('#xray-panel');
  if (xrayPanel) {
    const xrayToggles = $$('[data-xray-toggle]');
    const xrayClose = $('#xray-close');
    const xrayGrid = $('.xray-grid');
    const labelled = $$('[data-xray]');

    labelled.forEach((element) => {
      if (element.querySelector(':scope > .xray-tag')) return;
      const tag = document.createElement('span');
      tag.className = 'xray-tag';
      tag.setAttribute('aria-hidden', 'true');
      tag.textContent = element.dataset.xray;
      element.append(tag);
    });

    if (xrayGrid) {
      for (let i = 0; i < 12; i += 1) {
        xrayGrid.append(document.createElement('span'));
      }
    }

    const setXray = (enabled) => {
      root.classList.toggle('xray', enabled);
      xrayPanel.hidden = !enabled;
      xrayToggles.forEach((button) => button.setAttribute('aria-pressed', String(enabled)));
    };

    xrayToggles.forEach((button) => {
      button.addEventListener('click', () => setXray(!root.classList.contains('xray')));
    });
    if (xrayClose) xrayClose.addEventListener('click', () => setXray(false));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && root.classList.contains('xray')) setXray(false);
    });
    if (params.get('xray') === '1') setXray(true);
  }

  /* ------------------------------------------------------------------------
     [FEATURE: HAND-DRAWN NOTES]
     ------------------------------------------------------------------------ */
  const doodles = $$('.doodle');
  if (doodles.length) {
    if (!('IntersectionObserver' in window) || reduced || motionOff) {
      doodles.forEach((doodle) => doodle.classList.add('drawn'));
    } else {
      const doodleObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('drawn');
            doodleObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      doodles.forEach((doodle) => doodleObserver.observe(doodle));
    }
  }

  /* ------------------------------------------------------------------------
     OFFSCREEN ANIMATION PAUSE
     Keeps the decorative hero/RADAR loops from running in the background.
     ------------------------------------------------------------------------ */
  const animScopes = $$('.anim-scope');
  if (animScopes.length && 'IntersectionObserver' in window && !reduced && !motionOff) {
    const animObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
      });
    }, { rootMargin: '140px 0px' });
    animScopes.forEach((element) => animObserver.observe(element));
  }

  /* ------------------------------------------------------------------------
     [FEATURE: VIEW TRANSITIONS — progressive enhancement]
     Cross-document transitions need the destination page to opt in. This
     home page uses a same-document theme wipe and a card-led page
     exit; navigation itself is unchanged for reduced motion and no-JS.
     ------------------------------------------------------------------------ */
  if (document.startViewTransition && !reduced && !motionOff) {
    let navigating = false;
    $$('a[data-vt-page]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (event.button !== 0 || navigating) return;
        const card = link.closest('.project');
        const href = link.href;
        event.preventDefault();
        navigating = true;

        root.style.setProperty('--tx', `${event.clientX}px`);
        root.style.setProperty('--ty', `${event.clientY}px`);

        const transition = document.startViewTransition(() => {
          if (card) card.classList.add('vt-lift');
          document.body.classList.add('page-leaving');
        });
        const go = () => { window.location.href = href; };
        // If the destination does not opt into cross-document transitions,
        // the exit transition can be aborted by the browser. Navigation wins.
        Promise.race([
          transition.finished.catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 900)),
        ]).then(go, go);
      });
    });
  }
})();
