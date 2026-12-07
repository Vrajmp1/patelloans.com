(() => {
  const $ = (sel) => document.querySelector(sel);
  const money = (n, digits = 2) =>
    '$' + n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

  // ---------- Mortgage calculator ----------
  const amountEl = $('#loan-amount');
  const rateEl = $('#interest-rate');
  const rateOut = $('#rate-out');
  const termBtns = document.querySelectorAll('#loan-term button');
  let termYears = 30;

  function calculate() {
    const principal = Number(amountEl.value.replace(/[^0-9.]/g, '')) || 0;
    const annualRate = Number(rateEl.value) || 0;
    const n = termYears * 12;
    const r = annualRate / 1200;

    const payment = r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
    const total = payment * n;

    $('#result').textContent = money(Number.isFinite(payment) ? payment : 0);
    $('#total-interest').textContent = money(Math.max(total - principal, 0), 0);
    $('#total-paid').textContent = money(total || 0, 0);

    rateOut.textContent = annualRate.toFixed(3) + '%';
    const pct = ((annualRate - rateEl.min) / (rateEl.max - rateEl.min)) * 100;
    rateEl.style.setProperty('--fill', pct + '%');
  }

  amountEl.addEventListener('input', () => {
    const digits = amountEl.value.replace(/[^0-9]/g, '');
    amountEl.value = digits ? Number(digits).toLocaleString('en-US') : '';
    calculate();
  });
  rateEl.addEventListener('input', calculate);
  termBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      termBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      termYears = Number(btn.dataset.term);
      calculate();
    })
  );
  $('#calc-form').addEventListener('submit', (e) => e.preventDefault());
  calculate();

  // ---------- Nav: scrolled state + mobile menu ----------
  const nav = $('.nav');
  const toggle = $('.nav-toggle');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    if (open) nav.classList.add('scrolled');
  });
  document.querySelectorAll('.nav-links a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      }),
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => {
    // Anything already on screen at load shows right away; the rest animates in on scroll.
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('visible');
    else io.observe(el);
  });

  $('#year').textContent = new Date().getFullYear();
})();
