// Artistofilm watermark stamp. Three shapes, same words and red record dot:
//   circle  ring of text, turns as you scroll
//   square  text runs around the border, crawls as you scroll
//   rect    a film-slate tag with a blinking REC dot
// Use: <div data-stamp="circle|square|rect" data-stamp-pos="tl|tr|bl|br"> ... </div>  (the box needs position:relative)
// Other scripts can make one with window.afStamp('rect').
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var WORDS = 'Kinunan ng Artistofilm ● Parañaque ● 2025 ● ';
  var n = 0;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function base(shape, w, h) {
    var s = el('svg', { viewBox: '0 0 ' + w + ' ' + h, 'class': 'stamp stamp-' + shape, 'aria-hidden': 'true', focusable: 'false' });
    return s;
  }

  function circle() {
    var id = 'af-ring-' + (++n), s = base('circle', 200, 200);
    el('path', { id: id, d: 'M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0', fill: 'none' }, el('defs', {}, s));
    el('circle', { cx: 100, cy: 100, r: 96, 'class': 'st-bg' }, s);
    var t = el('text', {}, s), tp = el('textPath', { href: '#' + id }, t);
    tp.textContent = WORDS;
    el('circle', { cx: 100, cy: 100, r: 22, 'class': 'st-dot' }, s);
    return s;
  }

  function square() {
    var id = 'af-sq-' + (++n), s = base('square', 200, 200);
    // rounded square path the words travel along (clockwise from top-left)
    var d = 'M42,24 H158 A18,18 0 0 1 176,42 V158 A18,18 0 0 1 158,176 H42 A18,18 0 0 1 24,158 V42 A18,18 0 0 1 42,24 Z';
    var p = el('path', { id: id, d: d, fill: 'none' }, el('defs', {}, s));
    el('rect', { x: 3, y: 3, width: 194, height: 194, rx: 16, 'class': 'st-bg' }, s);
    el('rect', { x: 40, y: 40, width: 120, height: 120, rx: 8, 'class': 'st-line' }, s);
    var t = el('text', {}, s);
    // two copies so the crawl loops with no gap
    var a = el('textPath', { href: '#' + id }, t), b = el('textPath', { href: '#' + id }, t);
    a.textContent = b.textContent = WORDS;
    el('circle', { cx: 100, cy: 100, r: 26, 'class': 'st-dot' }, s);
    s._crawl = { a: a, b: b, p: p, len: 0 };
    requestAnimationFrame(function () { // fit the words to the border length
      var L = p.getTotalLength ? p.getTotalLength() : 577;
      s._crawl.len = L;
      [a, b].forEach(function (x) { x.setAttribute('textLength', L - 6); x.setAttribute('lengthAdjust', 'spacing'); });
      b.setAttribute('startOffset', -L);
    });
    return s;
  }

  function rect() {
    var s = base('rect', 330, 112);
    el('rect', { x: 2, y: 2, width: 326, height: 108, rx: 6, 'class': 'st-bg' }, s);
    el('line', { x1: 100, y1: 14, x2: 100, y2: 98, 'class': 'st-line' }, s);
    el('circle', { cx: 51, cy: 56, r: 33, 'class': 'st-line' }, s);
    el('circle', { cx: 51, cy: 56, r: 21, 'class': 'st-dot st-blink' }, s);
    var l1 = el('text', { x: 118, y: 34, 'class': 'st-small' }, s); l1.textContent = 'REC ● Kinunan ng';
    var l2 = el('text', { x: 116, y: 74, 'class': 'st-big' }, s); l2.textContent = 'ARTISTOFILM';
    var l3 = el('text', { x: 118, y: 96, 'class': 'st-small' }, s); l3.textContent = 'Parañaque ● 2025';
    return s;
  }

  var make = { circle: circle, square: square, rect: rect };
  window.afStamp = function (shape) { return (make[shape] || circle)(); };

  Array.prototype.forEach.call(document.querySelectorAll('[data-stamp]'), function (box) {
    var s = window.afStamp(box.getAttribute('data-stamp'));
    s.classList.add('pos-' + (box.getAttribute('data-stamp-pos') || 'tr'));
    box.appendChild(s);
  });
})();
