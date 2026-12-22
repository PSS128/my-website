// ── Photo lightbox ───────────────────────────────────────
(function () {
  const gallery = document.querySelector('.tennis-gallery');
  if (!gallery) return;

  const lightbox  = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lightbox-img');
  const btnClose  = document.getElementById('lightbox-close');
  const btnPrev   = document.getElementById('lightbox-prev');
  const btnNext   = document.getElementById('lightbox-next');
  const imgs      = Array.from(gallery.querySelectorAll('img'));
  let current     = 0;

  function show(index) {
    current = (index + imgs.length) % imgs.length;
    lbImg.src = imgs[current].src;
    lbImg.alt = imgs[current].alt;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    btnClose.focus();
  }

  function close() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    imgs[current].focus();
  }

  imgs.forEach((img, i) => {
    img.setAttribute('tabindex', '0');
    img.addEventListener('click', () => show(i));
    img.addEventListener('keydown', e => { if (e.key === 'Enter') show(i); });
  });

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', () => show(current - 1));
  btnNext.addEventListener('click', () => show(current + 1));

  // Click backdrop to close
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape')      close();
    if (e.key === 'ArrowLeft')   show(current - 1);
    if (e.key === 'ArrowRight')  show(current + 1);
  });
})();


// ── Testimonial slider ────────────────────────────────────
(function () {
  const track    = document.getElementById('testimonial-track');
  const prevBtn  = document.getElementById('testimonial-prev');
  const nextBtn  = document.getElementById('testimonial-next');
  const dotsWrap = document.getElementById('testimonial-dots');
  if (!track) return;

  const cards = Array.from(track.children);
  let current  = 0;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'testimonial-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    dotsWrap.querySelectorAll('.testimonial-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));
})();


// ── Active nav link ───────────────────────────────────────
(function () {
  const links = document.querySelectorAll('.nav nav a');
  const current = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    if (link.getAttribute('href') === current) {
      link.style.color = '#222';
      link.style.fontWeight = 'bold';
    }
  });
})();


// ── Resume accordion ──────────────────────────────────────
(function () {
  const triggers = document.querySelectorAll('.entry-trigger');
  const toggleAllBtn = document.getElementById('toggle-all-btn');

  if (!triggers.length) return;

  // Open or close a single entry
  function openEntry(trigger) {
    const body = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!body) return;
    trigger.setAttribute('aria-expanded', 'true');
    body.style.maxHeight = body.scrollHeight + 'px';
  }

  function closeEntry(trigger) {
    const body = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!body) return;
    trigger.setAttribute('aria-expanded', 'false');
    body.style.maxHeight = '0';
  }

  function isOpen(trigger) {
    return trigger.getAttribute('aria-expanded') === 'true';
  }

  // Toggle a single entry on click
  triggers.forEach(trigger => {
    trigger.addEventListener('click', function () {
      if (isOpen(this)) {
        closeEntry(this);
      } else {
        openEntry(this);
      }
      syncToggleAllLabel();
    });

    // Keyboard: also allow Enter / Space (buttons handle these natively,
    // but this ensures arrow-key navigation works in the entry list)
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const entries = Array.from(triggers);
        const next = entries[entries.indexOf(this) + 1];
        if (next) next.focus();
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const entries = Array.from(triggers);
        const prev = entries[entries.indexOf(this) - 1];
        if (prev) prev.focus();
      }
    });
  });

  // Expand All / Collapse All
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', function () {
      const allOpen = Array.from(triggers).every(isOpen);
      triggers.forEach(allOpen ? closeEntry : openEntry);
      this.textContent = allOpen ? 'Expand All' : 'Collapse All';
    });
  }

  // Keep the button label in sync after individual toggles
  function syncToggleAllLabel() {
    if (!toggleAllBtn) return;
    const allOpen = Array.from(triggers).every(isOpen);
    toggleAllBtn.textContent = allOpen ? 'Collapse All' : 'Expand All';
  }
})();


// ── Project reader ───────────────────────────────────────
(function () {
  const grid = document.querySelector('.project-grid');
  if (!grid) return;

  const projects = [...grid.querySelectorAll('.project')];
  if ('ResizeObserver' in window) {
    // Reserve the card's natural height plus a 24px gap in 4px grid rows.
    const sizing = new ResizeObserver(entries => {
      for (const entry of entries) {
        const rows = Math.ceil((entry.contentRect.height + 24) / 4);
        entry.target.style.setProperty('--project-rows', rows);
      }
    });
    projects.forEach(project => sizing.observe(project));
    grid.classList.add('measured');
  }

  const dialog = document.querySelector('.project-dialog');
  if (!dialog || !dialog.showModal) return;
  const picture = dialog.querySelector('.project-picture');
  const body = dialog.querySelector('.project-body');
  const count = n => String(n).padStart(2, '0');
  let current = 0;

  // Reuse the visible copy and links so the two views always agree.
  function show(index) {
    current = (index + projects.length) % projects.length;
    const project = projects[current];
    const visual = project.querySelector('.project-thumb > *').cloneNode(true);
    if (visual.tagName === 'IMG') {
      const zoom = document.createElement('a');
      zoom.href = visual.src;
      zoom.target = '_blank';
      zoom.rel = 'noopener';
      zoom.setAttribute('aria-label', 'Open full-size image of ' + project.dataset.title);
      zoom.append(visual);
      picture.replaceChildren(zoom);
    } else {
      picture.replaceChildren(visual);
    }

    dialog.querySelector('#project-title').textContent = project.dataset.title;
    dialog.querySelector('.project-tags').textContent = project.dataset.tags;
    dialog.querySelector('.project-question').textContent = project.dataset.question;
    dialog.querySelector('.project-count').textContent = count(current + 1) + ' / ' + count(projects.length);
    body.replaceChildren(
      project.querySelector('.project-description').cloneNode(true),
      project.querySelector('.project-links').cloneNode(true)
    );
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  projects.forEach((project, index) => {
    const trigger = project.querySelector('.project-open');
    trigger.disabled = false;
    trigger.addEventListener('click', () => show(index));
  });
  dialog.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  });
  dialog.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => projects[current].querySelector('.project-open').focus());
})();


// ── Book homepage: parallax, cursor light, page-turn ─────
(function () {
  const book = document.querySelector('.book');
  if (!book) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Cursor-illumination layer ──
  const light = document.querySelector('.book-cursor-light');
  if (light && !reduceMotion) {
    let pending = false;
    let lastX = window.innerWidth / 2;
    let lastY = window.innerHeight / 2;

    function update() {
      light.style.setProperty('--mx', lastX + 'px');
      light.style.setProperty('--my', lastY + 'px');
      pending = false;
    }

    document.addEventListener('mousemove', (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!pending) {
        pending = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });

    // Activate after page settles in
    setTimeout(() => light.classList.add('is-active'), 700);

    // Hide light when cursor leaves the window
    document.addEventListener('mouseleave', () => light.classList.remove('is-active'));
    document.addEventListener('mouseenter', () => light.classList.add('is-active'));
  }

  // ── Title-page parallax ──
  const titlepage = document.getElementById('titlepage');
  if (titlepage && !reduceMotion) {
    const layers = titlepage.querySelectorAll('[data-parallax-depth]');
    let pending = false;
    let cx = 0, cy = 0;

    function applyParallax() {
      layers.forEach(layer => {
        const depth = parseFloat(layer.dataset.parallaxDepth) || 0;
        const tx = -cx * depth;
        const ty = -cy * depth;
        layer.style.transform = 'translate(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px)';
      });
      pending = false;
    }

    titlepage.addEventListener('mousemove', (e) => {
      const rect = titlepage.getBoundingClientRect();
      cx = (e.clientX - rect.left) / rect.width - 0.5;   // -0.5 .. 0.5
      cy = (e.clientY - rect.top) / rect.height - 0.5;
      if (!pending) {
        pending = true;
        requestAnimationFrame(applyParallax);
      }
    }, { passive: true });

    titlepage.addEventListener('mouseleave', () => {
      cx = 0; cy = 0;
      requestAnimationFrame(applyParallax);
    });
  }

  // ── Page-turn transition for chapter links ──
  const chapterLinks = document.querySelectorAll('[data-chapter-link]');
  chapterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Let modified clicks (cmd/ctrl/shift/middle) work normally
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      // Skip new-tab links
      if (link.target && link.target !== '_self') return;
      if (reduceMotion) return;

      e.preventDefault();
      const href = link.getAttribute('href');
      book.classList.add('is-turning');

      // Navigate after the transform completes; fallback if transitionend doesn't fire
      let navigated = false;
      const go = () => {
        if (navigated) return;
        navigated = true;
        window.location.href = href;
      };
      book.addEventListener('transitionend', (ev) => {
        if (ev.propertyName === 'transform') go();
      }, { once: true });
      setTimeout(go, 480);
    });
  });
})();


// ── Threshold homepage ───────────────────────────────────
(function () {
  if (!document.body.classList.contains('is-threshold')) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The horizon scrolls with the document. Only the two lines of prose need a reveal.
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('is-pending');
        observer.unobserve(entry.target);
      });
    });
    document.querySelectorAll('.reverie-fragments li').forEach(line => {
      line.classList.add('is-pending');
      observer.observe(line);
    });
  }

  // Fade only a regular, same-tab visit. Restore the page on Back.
  let fade;
  document.querySelectorAll('[data-soft-link]').forEach(link => {
    link.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((link.target && link.target !== '_self') || reduceMotion.matches || !document.body.animate) return;

      e.preventDefault();
      if (fade) return;
      fade = document.body.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 150, easing: 'ease-out', fill: 'forwards'
      });
      fade.onfinish = () => window.location.assign(link.href);
    });
  });

  window.addEventListener('pageshow', event => {
    if (!event.persisted || !fade) return;
    fade.cancel();
    fade = null;
  });
})();
