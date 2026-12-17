/* DentHub prototype · tiny interactions (no build step, no server) */
(function () {
  var KEY = 'denthub-lang';
  function current() { return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ar'; }
  function apply(lang) {
    var en = lang === 'en';
    document.documentElement.setAttribute('lang', en ? 'en' : 'ar');
    document.documentElement.setAttribute('dir', en ? 'ltr' : 'rtl');
    document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
      b.setAttribute('aria-label', en ? 'Switch to Arabic' : 'التبديل للإنجليزية');
    });
    document.querySelectorAll('option[data-ar]').forEach(function (o) {
      o.textContent = en ? o.getAttribute('data-en') : o.getAttribute('data-ar');
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }
  function toggle() { apply(current() === 'en' ? 'ar' : 'en'); }

  document.addEventListener('click', function (e) {
    var lang = e.target.closest('[data-lang-toggle]');
    if (lang) { e.preventDefault(); toggle(); return; }

    var fill = e.target.closest('[data-fill-email]');
    if (fill) {
      e.preventDefault();
      var form = document.querySelector('form[data-login-form]');
      if (form) {
        form.querySelector('input[name="email"]').value = fill.getAttribute('data-fill-email');
        form.querySelector('input[name="password"]').value = 'denthub123';
        var mail = form.querySelector('input[name="email"]');
        mail.focus(); mail.select();
      }
      return;
    }

    var flt = e.target.closest('[data-filter]');
    if (flt) {
      e.preventDefault();
      var group = flt.closest('[data-filter-group]');
      if (!group) return;
      var value = flt.getAttribute('data-filter');
      group.querySelectorAll('[data-filter]').forEach(function (b) { b.classList.toggle('is-on', b === flt); });
      var scope = document.querySelector(group.getAttribute('data-filter-group')) || document;
      scope.querySelectorAll('[data-tags]').forEach(function (card) {
        var tags = (card.getAttribute('data-tags') || '').split(' ');
        card.style.display = (value === 'all' || tags.indexOf(value) > -1) ? '' : 'none';
      });
      return;
    }

    var rate = e.target.closest('[data-rate]');
    if (rate) {
      e.preventDefault();
      var box = rate.closest('.rating-row');
      var n = parseInt(rate.getAttribute('data-rate'), 10);
      box.querySelectorAll('[data-rate]').forEach(function (b) {
        b.classList.toggle('is-on', parseInt(b.getAttribute('data-rate'), 10) <= n);
        b.style.background = parseInt(b.getAttribute('data-rate'), 10) <= n ? '#EAF4FF' : '';
        b.style.color = parseInt(b.getAttribute('data-rate'), 10) <= n ? '#2E7BD6' : '';
        b.style.borderColor = parseInt(b.getAttribute('data-rate'), 10) <= n ? '#2E7BD6' : '';
      });
      var out = box.parentNode.querySelector('[data-rate-out]');
      if (out) out.textContent = n + ' / 5';
      return;
    }

    var pick = e.target.closest('[data-pick]');
    if (pick) {
      e.preventDefault();
      var groupName = pick.getAttribute('data-pick');
      document.querySelectorAll('[data-pick="' + groupName + '"]').forEach(function (b) {
        b.classList.toggle('is-on', b === pick);
        if (b.classList.contains('role-toggle')) b.setAttribute('aria-pressed', b === pick ? 'true' : 'false');
      });
      document.querySelectorAll('[data-pick-panel]').forEach(function (p) {
        p.hidden = p.getAttribute('data-pick-panel') !== pick.getAttribute('data-value');
      });
      return;
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) {}
    var q = new URLSearchParams(location.search).get('lang');
    apply(q || stored || 'ar');
  });
})();
