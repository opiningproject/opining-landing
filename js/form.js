// Demo form and the moment picker below it.
(function() {
  // TODO: the details are not sent anywhere yet. Connect the backend here.
  function setup(form, done, email, nextStep) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var wrong = Array.from(form.querySelectorAll('[required]')).filter(function(el) {
        return !el.closest('[hidden]') && (!el.value.trim() || !el.checkValidity());
      });
      wrong.forEach(function(el) { el.classList.add('is-wrong'); });
      if (wrong.length) { wrong[0].focus(); return; }
      if (nextStep && nextStep()) return;

      email.textContent = form.elements.email.value.trim();
      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    });
    form.addEventListener('input', function(e) { e.target.classList.remove('is-wrong'); });
  }
  function byId(id) { return document.getElementById(id); }

  // request form: first your details, then the restaurant
  var lead = byId('lead-form');
  var parts = lead.querySelectorAll('.lead-step');
  var marks = lead.querySelectorAll('.lead-steps li');
  function showPart(n) {
    parts.forEach(function(p, i) { p.hidden = i !== n; });
    marks.forEach(function(m, i) {
      m.classList.toggle('on', i === n);
      m.classList.toggle('done', i < n);
      if (i === n) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current');
    });
    byId('leadBack').hidden = n === 0;
    parts[n].querySelector('.lead-input').focus({ preventScroll: true });
  }
  setup(lead, byId('lead-done'), byId('leadEmail'), function() {
    if (parts[0].hidden) return false;
    showPart(1);
    return true;
  });
  byId('leadBack').addEventListener('click', function() { showPart(0); });

  var days = document.getElementById('calDays');
  setup(byId('calForm'), byId('calDone'), byId('calEmail'));
  var slots = document.getElementById('calSlots');
  var month = document.getElementById('calMonth');
  var prev = document.getElementById('calPrev');
  var next = document.getElementById('calNext');
  var pick = document.getElementById('calPick');
  var cal = byId('cal'), step = byId('calStep'), form = byId('calForm');
  var MAX_WEEKS = 8;
  var week = 0, day = null, time = null, picked = null;

  function locale() { return document.documentElement.lang === 'en' ? 'en-GB' : 'nl-NL'; }
  function format(date, options) { return date.toLocaleDateString(locale(), options); }

  // Monday of the first week that still has a working day after today
  var first = new Date();
  first.setHours(0, 0, 0, 0);
  first.setDate(first.getDate() + 1);
  var earliest = new Date(first);
  if (first.getDay() === 6) first.setDate(first.getDate() + 2);
  if (first.getDay() === 0) first.setDate(first.getDate() + 1);
  first.setDate(first.getDate() - (first.getDay() + 6) % 7);

  function button(cls, on, off, html, click) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.disabled = off;
    b.setAttribute('aria-pressed', on);
    b.innerHTML = html;
    b.addEventListener('click', click);
    return b;
  }

  function render() {
    var monday = new Date(first);
    monday.setDate(monday.getDate() + week * 7);
    month.textContent = format(monday, { month: 'long', year: 'numeric' });
    prev.disabled = week === 0;
    next.disabled = week === MAX_WEEKS - 1;

    days.replaceChildren();
    for (var i = 0; i < 5; i++) {
      (function(date) {
        date.setDate(date.getDate() + i);
        days.appendChild(button('cal-day', !!day && +day === +date, date < earliest,
          '<small>' + format(date, { weekday: 'short' }) + '</small>' + date.getDate(),
          function() { day = date; time = null; render(); }));
      })(new Date(monday));
    }

    slots.hidden = !day;
    slots.replaceChildren();
    for (var m = 9 * 60; day && m < 17 * 60; m += 30) {
      (function(label) {
        slots.appendChild(button('cal-slot', time === label, false, label,
          function() { time = label; render(); }));
      })(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
    }
    document.getElementById('calHint').hidden = !!day;
    pick.disabled = !time;
    showPicked();
  }

  function showPicked() {
    if (!picked) return;
    var text = format(picked.day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + picked.time;
    document.querySelectorAll('.cal-moment').forEach(function(el) { el.textContent = text; });
    form.elements.moment.value = text;
  }

  prev.addEventListener('click', function() { week--; day = time = null; render(); });
  next.addEventListener('click', function() { week++; day = time = null; render(); });
  pick.addEventListener('click', function() {
    picked = { day: day, time: time };
    showPicked();
    // the card keeps its height, so the page does not move between the steps
    cal.style.minHeight = cal.offsetHeight + 'px';
    step.hidden = true;
    form.hidden = false;
    form.querySelector('h3').focus({ preventScroll: true });
  });
  document.querySelectorAll('.cal-edit').forEach(function(b) {
    b.addEventListener('click', function() {
      form.hidden = true;
      step.hidden = false;
      cal.style.minHeight = '';
      pick.focus({ preventScroll: true });
    });
  });
  document.addEventListener('langchange', render);
  render();
})();
