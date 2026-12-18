// Artistofilm photo viewer: tap any photo to see it large.
// Next/previous buttons, arrow keys, swipe on phones, Esc or tap outside to close.
(function () {
  var pics = Array.prototype.slice.call(document.querySelectorAll(
    '.hero .pic img, .profile .card img, .chapter .big img, .strip img, .reel img'));
  if (!pics.length || !window.HTMLDialogElement) return;

  var dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Photo viewer');
  dlg.innerHTML =
    '<div class="lb-top"><span class="mono lb-n"></span><button type="button" class="lb-x mono">Close ✕</button></div>' +
    '<figure class="lb-fig"><img alt=""><figcaption class="lb-cap"></figcaption></figure>' +
    '<button type="button" class="lb-nav lb-prev" aria-label="Previous photo">←</button>' +
    '<button type="button" class="lb-nav lb-next" aria-label="Next photo">→</button>';
  document.body.appendChild(dlg);

  var img = dlg.querySelector('.lb-fig img'), cap = dlg.querySelector('.lb-cap'), num = dlg.querySelector('.lb-n');
  var i = 0, opener = null;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function show(k, dir) {
    i = (k + pics.length) % pics.length;
    var p = pics[i];
    img.classList.remove('in', 'from-l', 'from-r');
    void img.offsetWidth;
    img.src = p.currentSrc || p.src;
    img.alt = p.alt || '';
    cap.textContent = p.alt || '';
    num.textContent = pad(i + 1) + ' / ' + pad(pics.length);
    img.classList.add(dir < 0 ? 'from-l' : dir > 0 ? 'from-r' : 'in');
    requestAnimationFrame(function () { img.classList.add('in'); });
  }
  function open(k) { opener = document.activeElement; show(k, 0); dlg.showModal(); document.documentElement.classList.add('lb-open'); }
  function close() { dlg.close(); }

  pics.forEach(function (p, k) {
    p.classList.add('zoomable');
    p.setAttribute('tabindex', '0');
    p.setAttribute('role', 'button');
    p.setAttribute('aria-label', 'View larger: ' + (p.alt || 'photo'));
    p.addEventListener('click', function () { open(k); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(k); } });
  });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(i - 1, -1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(i + 1, 1); });
  dlg.querySelector('.lb-x').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-fig')) close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show(i + 1, 1);
    if (e.key === 'ArrowLeft') show(i - 1, -1);
  });
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('lb-open');
    if (opener && opener.focus) opener.focus();
  });
  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
})();
