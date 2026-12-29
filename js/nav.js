function toggleNav() {
  document.getElementById('navHamburger').classList.toggle('open');
  document.getElementById('navMobile').classList.toggle('open');
}

function toggleLangMenu(e) {
  e.stopPropagation();
  document.getElementById('langMenu').classList.toggle('open');
}


function toggleMobileLangMenu(e) {
  e.stopPropagation();
  document.getElementById('mobileLangMenu').classList.toggle('open');
}

function selectLang(code, e) {
  e.stopPropagation();
  window.applyLang(code);
}

(function() {
  var nav = document.querySelector('nav');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

(function() {
  var sel = document.querySelector('.nav-actions .nav-lang-sel');
  if (!sel) return;
  var menu = document.getElementById('langMenu');
  sel.addEventListener('mouseenter', function() { menu.classList.add('open'); });
  sel.addEventListener('mouseleave', function() { menu.classList.remove('open'); });
})();

document.addEventListener('click', function() {
  var m1 = document.getElementById('langMenu');
  var m3 = document.getElementById('mobileLangMenu');
  if (m1) m1.classList.remove('open');
  if (m3) m3.classList.remove('open');
});

// Dropdowns: hover on desktop, click/tap and keyboard everywhere
(function() {
  var drops = Array.from(document.querySelectorAll('.nav-drop'));

  // Mobile: an open submenu fills the screen, the logo makes room for a back button.
  // Clicking it bubbles to the document listener below, which closes the submenu.
  var inner = document.querySelector('.nav-inner');
  var back = document.createElement('button');
  back.type = 'button';
  back.className = 'nav-back';
  back.innerHTML = '<svg width="7" height="12" viewBox="0 0 7 12" fill="none" aria-hidden="true"><path d="M6 1L1 6L6 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
  inner.insertBefore(back, inner.firstChild);
  function syncBack() {
    var open = document.querySelector('.nav-mobile .nav-drop.open');
    inner.classList.toggle('nav-sub', !!open);
    if (open) back.lastChild.textContent = open.querySelector('.nav-drop-btn').textContent.trim();
  }
  document.addEventListener('langchange', syncBack);

  function setOpen(drop, open) {
    drop.classList.toggle('open', open);
    drop.querySelector('.nav-drop-btn').setAttribute('aria-expanded', open);
    syncBack();
  }
  function closeAll(except) {
    drops.forEach(function(d) { if (d !== except) setOpen(d, false); });
  }

  drops.forEach(function(drop) {
    var btn = drop.querySelector('.nav-drop-btn');
    var hover = !drop.closest('.nav-mobile');
    var hovered = false;
    if (hover) {
      drop.addEventListener('pointerenter', function(e) {
        if (e.pointerType !== 'mouse') return;
        hovered = true;
        closeAll(drop);
        setOpen(drop, true);
      });
      drop.addEventListener('pointerleave', function(e) {
        if (e.pointerType !== 'mouse') return;
        hovered = false;
        setOpen(drop, false);
      });
    }
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      closeAll(drop);
      // A mouse click on an already hovered item must not close it again
      setOpen(drop, (hovered && e.detail > 0) || !drop.classList.contains('open'));
    });
  });

  document.addEventListener('click', function(e) {
    if (!e.target.closest('.nav-drop-menu')) closeAll();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.nav-drop.open');
    if (open && open.contains(document.activeElement)) open.querySelector('.nav-drop-btn').focus();
    closeAll();
  });

  // Links to a section on the current page: close the menu, there is no page load
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(function(a) {
    a.addEventListener('click', function() {
      closeAll();
      var mobile = document.getElementById('navMobile');
      if (mobile.classList.contains('open')) toggleNav();
    });
  });
})();

// "Eén platform" above the footer: hovering (or tabbing to) a title shows its own pair of images
(function() {
  var items = document.querySelectorAll('.steps-list li');
  var sets = document.querySelectorAll('.steps-set');
  items.forEach(function(item, n) {
    function show() {
      items.forEach(function(o, i) {
        o.classList.toggle('on', i === n);
        sets[i].classList.toggle('on', i === n);
      });
    }
    item.addEventListener('mouseenter', show);
    item.addEventListener('focusin', show);
  });
})();
