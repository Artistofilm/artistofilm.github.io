// Artistofilm photo viewer: tap any photo to see it large, with the Artistofilm stamp on it.
// Next/previous buttons, arrow keys, swipe on phones, Esc or tap outside to close.
// Works with the carousels: their looping copies open the original photo.
(function () {
  if (!window.HTMLDialogElement) return;
  var SEL = '.hero .pic img, .profile .card img, .chapter .big img, .spin .tile img';
  var pics = Array.prototype.filter.call(document.querySelectorAll(SEL), function (p) { return !p.closest('[data-clone]'); });
  if (!pics.length) return;

  var dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Photo viewer');
  dlg.innerHTML =
    '<div class="lb-top"><span class="mono lb-n"></span><button type="button" class="lb-x mono">Close ✕</button></div>' +
    '<figure class="lb-fig"><span class="lb-pic"><img alt=""></span><figcaption class="lb-cap"></figcaption></figure>' +
    '<button type="button" class="lb-nav lb-prev" aria-label="Previous photo">←</button>' +
    '<button type="button" class="lb-nav lb-next" aria-label="Next photo">→</button>';
  document.body.appendChild(dlg);
  var holder = dlg.querySelector('.lb-pic');
  if (window.afStamp) { var st = window.afStamp('rect'); st.classList.add('pos-br'); holder.appendChild(st); }

  var img = holder.querySelector('img'), cap = dlg.querySelector('.lb-cap'), num = dlg.querySelector('.lb-n');
  var i = 0, opener = null;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function show(k, dir) {
    i = (k + pics.length) % pics.length;
    var p = pics[i];
    holder.classList.remove('in', 'from-l', 'from-r');
    void holder.offsetWidth;
    img.src = p.currentSrc || p.src;
    img.alt = p.alt || '';
    cap.textContent = p.alt || '';
    num.textContent = pad(i + 1) + ' / ' + pad(pics.length);
    holder.classList.add(dir < 0 ? 'from-l' : dir > 0 ? 'from-r' : 'in');
    requestAnimationFrame(function () { holder.classList.add('in'); });
  }
  function open(k) { opener = document.activeElement; show(k, 0); dlg.showModal(); document.documentElement.classList.add('lb-open'); }

  pics.forEach(function (p) {
    p.classList.add('zoomable');
    p.setAttribute('tabindex', '0');
    p.setAttribute('role', 'button');
    p.setAttribute('aria-label', 'View larger: ' + (p.alt || 'photo'));
  });
  function indexOf(t) {
    var k = pics.indexOf(t);
    if (k < 0) for (var j = 0; j < pics.length; j++) if (pics[j].getAttribute('src') === t.getAttribute('src')) return j;
    return k;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest(SEL);
    if (!t || dlg.contains(t)) return;
    var k = indexOf(t); if (k >= 0) open(k);
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('zoomable')) { e.preventDefault(); open(indexOf(e.target)); }
  });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(i - 1, -1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(i + 1, 1); });
  dlg.querySelector('.lb-x').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-fig')) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show(i + 1, 1);
    if (e.key === 'ArrowLeft') show(i - 1, -1);
  });
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('lb-open');
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  });
  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
})();
