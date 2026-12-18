// Artistofilm scroll motion. Plain JS, no library.
// - Reveals: headlines rise word by word, cards and grids stagger in (IntersectionObserver).
// - Scrubbed: hero wordmark splits and the record dot grows, chapter photos open like a shutter
//   and zoom out, circle stamps rotate, square stamps crawl, booking headline slides, top-bar timecode + progress follow the scroll.
// Everything is visible without this file. Reduced-motion users get no movement, only the live timecode/label.
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- top bar: current section + timecode + progress ---------- */
  var nowEl = document.getElementById('now');
  var tcEl = document.getElementById('tc');
  var prog = document.querySelector('.bar .prog');
  var marks = $('[data-chapter]');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function bar() {
    var max = Math.max(1, root.scrollHeight - innerHeight);
    var p = Math.min(1, Math.max(0, scrollY / max));
    if (prog) prog.style.transform = 'scaleX(' + p + ')';
    if (tcEl) { // the page plays like a 3-minute reel
      var f = Math.round(p * 180 * 24), s = Math.floor(f / 24);
      tcEl.textContent = '00:' + pad(Math.floor(s / 60)) + ':' + pad(s % 60) + ':' + pad(f % 24);
    }
    if (nowEl) {
      var name = 'Artistofilm';
      for (var i = 0; i < marks.length; i++) if (marks[i].getBoundingClientRect().top < innerHeight * 0.35) name = marks[i].getAttribute('data-chapter');
      if (nowEl.textContent !== name) {
        nowEl.textContent = name;
        if (!reduce) { nowEl.classList.remove('flip'); void nowEl.offsetWidth; nowEl.classList.add('flip'); }
      }
    }
  }

  if (reduce) { addEventListener('scroll', bar, { passive: true }); bar(); return; }
  root.classList.add('sx');

  /* ---------- split headlines into masked words ---------- */
  $('.chapter h3, .profile h2, .services h2, .selected h2, .hero .sub, .book h2').forEach(function (h) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'); w.className = 'w';
            var i = document.createElement('i'); i.textContent = part; w.appendChild(i); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'B') {
          var w = document.createElement('span'); w.className = 'w';
          var i = document.createElement('i'); n.parentNode.replaceChild(w, n); i.appendChild(n); w.appendChild(i);
        }
      });
    };
    walk(h);
    $('.w > i', h).forEach(function (el, k) { el.style.transitionDelay = (k * 55) + 'ms'; });
    h.classList.add('split');
  });

  /* ---------- staggered reveals ---------- */
  var groups = [
    ['.profile .card', 0], ['.profile .roles span', 50], ['.stats > div', 90], ['.profile .lead', 0],
    ['.chapter .head p', 80], ['.strip figure', 90], ['.vid', 80], ['.sig', 0], ['.reel figure', 70],
    ['.films li', 60], ['.spin', 140], ['.svc > div', 90], ['.book p, .book .row, .book .contact', 90], ['.label', 0]
  ];
  groups.forEach(function (g) {
    var seen = new Map();
    $(g[0]).forEach(function (el) {
      var k = seen.get(el.parentNode) || 0; seen.set(el.parentNode, k + 1);
      el.classList.add('rv'); el.style.transitionDelay = (k * g[1]) + 'ms';
    });
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      if (e.target.matches('.stats > div')) count(e.target.querySelector('b'));
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  $('.rv, .split').forEach(function (el) { io.observe(el); });

  function count(b) {
    if (!b) return;
    var m = b.textContent.match(/^(\d+)(.*)$/); if (!m) return;
    var to = +m[1], t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
      b.textContent = Math.round(to * e) + m[2];
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- scrubbed effects ---------- */
  var hero = document.querySelector('.hero');
  var heroImg = document.querySelector('.hero .pic img');
  var bigs = $('.chapter .big');
  var stamps = $('.stamp-circle');
  var squares = $('.stamp-square');
  var slide = document.querySelector('.book h2');
  function prog01(el, a, b) { // 0 when el top hits a*vh, 1 when it hits b*vh
    var r = el.getBoundingClientRect(), y = r.top / innerHeight;
    return Math.min(1, Math.max(0, (a - y) / (a - b)));
  }
  var ticking = false;
  function frame() {
    ticking = false;
    bar();
    if (hero) {
      var h = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.9)));
      hero.style.setProperty('--h', h.toFixed(4));
      if (heroImg) heroImg.style.transform = 'translateY(' + (h * 14) + '%) scale(' + (1.06 + h * 0.08) + ')';
    }
    bigs.forEach(function (b) {
      var p = prog01(b, 1, 0.15);
      b.style.setProperty('--open', p.toFixed(4));
    });
    stamps.forEach(function (s) {
      var r = s.getBoundingClientRect();
      s.style.transform = 'rotate(' + ((r.top / innerHeight) * -140).toFixed(1) + 'deg)';
    });
    squares.forEach(function (s) { // words crawl around the square border
      var c = s._crawl; if (!c || !c.len) return;
      var o = (((s.getBoundingClientRect().top / innerHeight) * -c.len * 0.9) % c.len + c.len) % c.len;
      c.a.setAttribute('startOffset', o.toFixed(1));
      c.b.setAttribute('startOffset', (o - c.len).toFixed(1));
    });
    if (slide) {
      var q = prog01(slide, 1.0, 0.62);
      if (scrollY + innerHeight >= root.scrollHeight - 4) q = 1; // bottom of the page: always finish
      slide.style.transform = 'translateX(' + ((1 - q) * 12).toFixed(2) + '%)';
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  /* ---------- hero entrance ---------- */
  requestAnimationFrame(function () { root.classList.add('ready'); });
})();
