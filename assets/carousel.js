// Artistofilm photo carousels. Each row (.spin) loops forever and drifts on its own.
// Drag or swipe a row to spin it; a hard flick spins fast, then it eases back to a calm drift
// in the direction you flung it. Hovering slows it down so a photo is easy to pick.
// A tap (no drag) still opens the photo viewer.
//   <div class="spin" data-speed="34" data-dir="-1"><div class="spin-track"> <figure class="tile"><img ...></figure> ... </div></div>
// HOW TO ADD A PHOTO: copy one <figure class="tile"> line into a row. Keep width/height = the photo's real size.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 1.2; // seconds to settle back to the drift after a flick

  Array.prototype.forEach.call(document.querySelectorAll('.spin'), function (view) {
    var track = view.querySelector('.spin-track');
    var originals = Array.prototype.slice.call(track.children);
    var cruise = reduce ? 0 : (parseFloat(view.dataset.speed) || 30);
    var dir = parseFloat(view.dataset.dir) < 0 ? -1 : 1;
    var vel = cruise * dir, off = parseFloat(view.dataset.start) || 0, loopW = 1;
    var down = false, dragging = false, x0 = 0, lastX = 0, lastT = 0, dragVel = 0, hover = false, onScreen = false, prev = 0;

    function build() {
      Array.prototype.forEach.call(track.querySelectorAll('[data-clone]'), function (c) { track.removeChild(c); });
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      loopW = Math.max(1, track.scrollWidth + gap);
      var sets = Math.ceil((view.clientWidth * 2) / loopW) + 1;
      for (var s = 0; s < sets; s++) originals.forEach(function (o) {
        var c = o.cloneNode(true);
        c.setAttribute('data-clone', ''); c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
      });
    }
    function place() {
      var x = ((off % loopW) + loopW) % loopW;
      track.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
    }
    function tick(t) {
      var dt = Math.min(0.05, (t - (prev || t)) / 1000); prev = t;
      if (!dragging) {
        var target = cruise * dir * (hover ? 0.2 : 1);
        vel += (target - vel) * Math.min(1, dt / EASE * 3);
        off += vel * dt;
      }
      place();
      if (onScreen || dragging || Math.abs(vel) > 1) requestAnimationFrame(tick); else prev = 0;
    }
    function wake() { if (!prev) requestAnimationFrame(tick); }

    view.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      down = true; dragging = false; x0 = lastX = e.clientX; lastT = performance.now(); dragVel = 0;
    });
    view.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!dragging && Math.abs(e.clientX - x0) > 6) { dragging = true; view.classList.add('grabbing'); try { view.setPointerCapture(e.pointerId); } catch (_) {} wake(); }
      if (!dragging) return;
      var now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT) / 1000;
      off -= dx;
      dragVel = dragVel * 0.6 + (-dx / dt) * 0.4;
      lastX = e.clientX; lastT = now;
    });
    function up() {
      if (!down) return;
      down = false;
      if (dragging) {
        vel = Math.max(-4000, Math.min(4000, dragVel));
        if (Math.abs(vel) > 20) dir = vel < 0 ? -1 : 1;
        view.classList.remove('grabbing');
        setTimeout(function () { dragging = false; }, 0);
        view._justDragged = true; setTimeout(function () { view._justDragged = false; }, 60);
      }
    }
    view.addEventListener('pointerup', up);
    view.addEventListener('pointercancel', up);
    // a drag must not count as a tap on the photo underneath
    view.addEventListener('click', function (e) { if (view._justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    view.addEventListener('dragstart', function (e) { e.preventDefault(); });
    view.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    view.addEventListener('pointerleave', function () { hover = false; });
    view.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { vel = 900; dir = 1; wake(); }
      if (e.key === 'ArrowLeft') { vel = -900; dir = -1; wake(); }
    });

    build(); place();
    new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; if (onScreen) wake(); }).observe(view);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); place(); }, 200); });
  });
})();
