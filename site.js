/* sewu.org motion: scroll fade-up and count-up numbers.
   The .js class gates every hidden-until-animated state, so no-JS visitors see the full page. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canObserve = 'IntersectionObserver' in window;

  function ready(fn) {
    if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
  }

  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var pre = el.getAttribute('data-prefix') || '';
    var suf = el.getAttribute('data-suffix') || '';
    var fmt = function (v) {
      return pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    };
    if (reduce || isNaN(target)) { el.textContent = fmt(target); return; }
    var dur = parseInt(el.getAttribute('data-duration') || '1600', 10), t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(target);
    }
    requestAnimationFrame(step);
  }

  ready(function () {
    var fades = [].slice.call(document.querySelectorAll('[data-fade]'));
    var counts = [].slice.call(document.querySelectorAll('[data-count]'));

    fades.forEach(function (el) {
      var d = el.getAttribute('data-delay');
      if (d) el.style.transitionDelay = d + 'ms';
    });

    if (reduce || !canObserve) {
      fades.forEach(function (el) { el.classList.add('is-visible'); });
      counts.forEach(countUp);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    fades.forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, wait = parseInt(el.getAttribute('data-count-delay') || '0', 10);
        setTimeout(function () { countUp(el); }, wait);
        co.unobserve(el);
      });
    }, { threshold: 0.4 });
    counts.forEach(function (el) { co.observe(el); });
  });
})();
