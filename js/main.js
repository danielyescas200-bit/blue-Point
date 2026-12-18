/* ==========================================================================
   Blue Point Pools & Spas: page behaviour
   Each block does one thing and can be removed on its own.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------ smooth scroll (Lenis) */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        closeMenu();
        lenis.scrollTo(target, { offset: 0, duration: 1.4 });
        history.replaceState(null, '', id);
      });
    });
  }

  /* ------------------------------------------------------------ one scroll loop for everything scroll-linked */
  var onScroll = [];
  var ticking = false;
  function runScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    for (var i = 0; i < onScroll.length; i++) onScroll[i](y, vh);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }, { passive: true });
  window.addEventListener('resize', function () { requestAnimationFrame(runScroll); });

  /* ------------------------------------------------------------ header: glass once scrolled, hides on the way down */
  var hdr = $('.hdr');
  var lastY = 0;
  onScroll.push(function (y) {
    hdr.classList.toggle('is-scrolled', y > 40);
    var goingDown = y > lastY && y > 400;
    if (!root.classList.contains('menu-open')) hdr.classList.toggle('is-hidden', goingDown);
    lastY = y;
  });

  /* ------------------------------------------------------------ mobile menu */
  var menuBtn = $('.menu-btn');
  var menu = $('#menu');
  function closeMenu() {
    if (!root.classList.contains('menu-open')) return;
    root.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = !root.classList.contains('menu-open');
      root.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      if (lenis) { open ? lenis.stop() : lenis.start(); }
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ------------------------------------------------------------ headings rise line by line, blocks fade up */
  $$('[data-split]').forEach(function (el) {
    var lines = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = lines.map(function (l) { return '<span class="ln"><span>' + l.trim() + '</span></span>'; }).join('');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('[data-split], [data-reveal], .step').forEach(function (el) { io.observe(el); });
  } else {
    $$('[data-split], [data-reveal], .step').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------------------ statement: words light up as you scroll past */
  var statement = $('[data-words]');
  if (statement) {
    var html = statement.innerHTML;
    /* wrap every word in a span, keeping <em> tags intact */
    statement.innerHTML = html.replace(/(<[^>]+>)|([^\s<]+)/g, function (m, tag, word) {
      return tag ? tag : '<span class="w">' + word + '</span>';
    });
    var words = $$('.w', statement);
    onScroll.push(function (y, vh) {
      var r = statement.getBoundingClientRect();
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      var lit = Math.round(Math.max(0, Math.min(1, p)) * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < lit);
    });
  }

  /* ------------------------------------------------------------ services: a pool-shaped photo follows the pointer */
  var float = $('.svc-float');
  if (float && finePointer && !reduce) {
    var fx = 0, fy = 0, tx = 0, ty = 0, floating = false;
    var floatImgs = $$('img', float);
    $$('.svc__row').forEach(function (row, i) {
      row.addEventListener('mouseenter', function () {
        float.classList.add('on');
        floatImgs.forEach(function (im, j) { im.classList.toggle('on', i === j); });
      });
      row.addEventListener('mouseleave', function () { float.classList.remove('on'); });
    });
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!floating) { floating = true; fx = tx; fy = ty; requestAnimationFrame(moveFloat); }
    });
    var moveFloat = function () {
      fx += (tx - fx) * 0.14; fy += (ty - fy) * 0.14;
      var tilt = Math.max(-8, Math.min(8, (tx - fx) * 0.08));
      float.style.transform = 'translate3d(' + (fx - 170) + 'px,' + (fy - 128) + 'px,0) rotate(' + tilt + 'deg) scale(' + (float.classList.contains('on') ? 1 : 0.6) + ')';
      requestAnimationFrame(moveFloat);
    };
  }

  /* ------------------------------------------------------------ shotcrete vs fiberglass: drag the divider */
  var vs = $('[data-vs]');
  if (vs) {
    var handle = $('.vs__handle', vs);
    var split = 50;
    var setSplit = function (v) {
      split = Math.max(8, Math.min(92, v));
      vs.style.setProperty('--split', split + '%');
      handle.setAttribute('aria-valuenow', String(Math.round(split)));
    };
    var fromEvent = function (e) {
      var r = vs.getBoundingClientRect();
      setSplit(((e.clientX - r.left) / r.width) * 100);
    };
    var dragging = false;
    vs.addEventListener('pointerdown', function (e) {
      if (window.innerWidth <= 760) return;
      dragging = true; vs.classList.add('dragging', 'touched');
      vs.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    vs.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    var stop = function () { dragging = false; vs.classList.remove('dragging'); };
    vs.addEventListener('pointerup', stop);
    vs.addEventListener('pointercancel', stop);
    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 4;
      if (e.key === 'ArrowLeft') { setSplit(split - step); vs.classList.add('touched'); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setSplit(split + step); vs.classList.add('touched'); e.preventDefault(); }
      if (e.key === 'Home') { setSplit(8); e.preventDefault(); }
      if (e.key === 'End') { setSplit(92); e.preventDefault(); }
    });
    /* a small nudge when it first scrolls into view, so people see it moves */
    if (!reduce && 'IntersectionObserver' in window) {
      var nudged = false;
      new IntersectionObserver(function (en, obs) {
        if (!en[0].isIntersecting || nudged) return;
        nudged = true; obs.disconnect();
        var t0 = performance.now();
        (function wobble(t) {
          if (vs.classList.contains('touched')) return;
          var k = (t - t0) / 1600;
          if (k > 1) { setSplit(50); return; }
          setSplit(50 + Math.sin(k * Math.PI * 2) * 12 * (1 - k));
          requestAnimationFrame(wobble);
        })(t0);
      }, { threshold: 0.6 }).observe(vs);
    }
  }

  /* ------------------------------------------------------------ process: the tube fills as you read the steps */
  var process = $('[data-process]');
  if (process) {
    var gaugeWater = $('.gauge__water', process);
    var gaugeStep = $('.gauge__step', process);
    var gaugeLabel = $('.gauge__label', process);
    var steps = $$('.step', process);
    onScroll.push(function (y, vh) {
      var list = $('.steps', process).getBoundingClientRect();
      var p = (vh * 0.5 - list.top) / list.height;
      p = Math.max(0, Math.min(1, p));
      gaugeWater.style.setProperty('--p', p.toFixed(3));
      var active = 0;
      steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < vh * 0.55) active = i; });
      var label = steps[active].getAttribute('data-label');
      if (gaugeLabel.textContent !== label) {
        gaugeStep.textContent = '0' + (active + 1);
        gaugeLabel.textContent = label;
      }
    });
  }

  /* ------------------------------------------------------------ gallery: vertical scroll moves the strip sideways */
  var gallery = $('[data-gallery]');
  if (gallery) {
    var track = $('.gallery__track', gallery);
    var count = $('.gallery__count', gallery);
    var shots = $$('.shot', gallery);
    var sizeGallery = function () {
      if (window.innerWidth <= 760 || reduce) { gallery.style.height = ''; track.style.transform = ''; return; }
      var extra = track.scrollWidth - window.innerWidth;
      gallery.style.height = (window.innerHeight + Math.max(0, extra)) + 'px';
    };
    sizeGallery();
    window.addEventListener('resize', sizeGallery);
    window.addEventListener('load', sizeGallery);
    onScroll.push(function (y, vh) {
      if (window.innerWidth <= 760 || reduce) return;
      var r = gallery.getBoundingClientRect();
      var extra = track.scrollWidth - window.innerWidth;
      var p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
      track.style.transform = 'translate3d(' + (-p * extra).toFixed(1) + 'px,0,0)';
      if (count) count.textContent = String(Math.min(shots.length, Math.floor(p * (shots.length - 1)) + 1)).padStart(2, '0') + ' / ' + String(shots.length).padStart(2, '0');
    });

    /* lightbox */
    var box = $('#lightbox');
    if (box && box.showModal) {
      var boxImg = $('img', box), boxCap = $('p', box);
      shots.forEach(function (s) {
        s.addEventListener('click', function () {
          var im = $('img', s);
          boxImg.src = s.getAttribute('data-full');
          boxImg.alt = im.alt;
          boxCap.textContent = $('figcaption', s).textContent;
          box.showModal();
          if (lenis) lenis.stop();
        });
      });
      box.addEventListener('close', function () { if (lenis) lenis.start(); });
      $('button', box).addEventListener('click', function () { box.close(); });
      box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    }
  }

  /* ------------------------------------------------------------ testimonials: crossfade, auto-advance, pauses on hover */
  var quotes = $('[data-quotes]');
  if (quotes) {
    var items = $$('.quote', quotes);
    var dots = $$('.quotes__dots i', quotes);
    var current = 0, timer = null;
    var show = function (i) {
      current = (i + items.length) % items.length;
      items.forEach(function (q, j) { q.classList.toggle('on', j === current); q.setAttribute('aria-hidden', String(j !== current)); });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === current); });
    };
    var play = function () { if (reduce) return; clearInterval(timer); timer = setInterval(function () { show(current + 1); }, 7000); };
    $('[data-prev]', quotes).addEventListener('click', function () { show(current - 1); play(); });
    $('[data-next]', quotes).addEventListener('click', function () { show(current + 1); play(); });
    quotes.addEventListener('mouseenter', function () { clearInterval(timer); });
    quotes.addEventListener('mouseleave', play);
    show(0); play();
  }

  /* ------------------------------------------------------------ consultation form (Formspree)
     While the action still says YOUR_FORM_ID the form is not connected: we say so
     honestly and point people to the phone, instead of faking a thank-you. */
  var form = $('[data-consult]');
  if (form) {
    var status = $('.form__status', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form.action.indexOf('YOUR_FORM_ID') !== -1) {
        status.className = 'form__status err';
        status.textContent = 'The form is not connected yet. Please call or text 432-224-0475.';
        return;
      }
      var btn = $('button[type="submit"]', form);
      btn.disabled = true;
      status.className = 'form__status';
      status.textContent = 'Sending...';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('bad status');
          form.reset();
          status.className = 'form__status ok';
          status.textContent = 'Thank you! We will reach out to schedule your consultation.';
        })
        .catch(function () {
          status.className = 'form__status err';
          status.textContent = 'Something went wrong. Please call or text 432-224-0475.';
        })
        .then(function () { btn.disabled = false; });
    });
  }

  /* ------------------------------------------------------------ custom cursor (mouse only) */
  if (finePointer && !reduce) {
    var cur = document.createElement('div');
    cur.className = 'cursor';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span></span>';
    document.body.appendChild(cur);
    var label = $('span', cur);
    var cx = -100, cy = -100, kx = -100, ky = -100;
    window.addEventListener('mousemove', function (e) { kx = e.clientX; ky = e.clientY; cur.classList.add('on'); });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
    (function loop() {
      cx += (kx - cx) * 0.22; cy += (ky - cy) * 0.22;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor], a, button, summary, label, .vs');
      cur.classList.remove('big', 'link');
      label.textContent = '';
      if (!t) return;
      var word = t.getAttribute('data-cursor') || (t.classList.contains('vs') ? 'Drag' : '');
      if (word) { cur.classList.add('big'); label.textContent = word; }
      else cur.classList.add('link');
    });
  }

  /* ------------------------------------------------------------ footer year */
  var yr = $('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();

  runScroll();
})();
