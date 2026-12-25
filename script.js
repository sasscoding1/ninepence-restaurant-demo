// Opening status
const status = document.querySelector('[data-status]');
if (status) {
  const s = Hours.status(new Date());
  status.textContent = s.text;
  status.dataset.open = s.open ? 'yes' : 'no';
}

// Mark today in the hours table
const today = Hours.weekday(Hours.shopClock(new Date(), Hours.SHOP.timeZone).date);
document.querySelectorAll('.hours tr[data-day]').forEach(row => {
  if (Number(row.dataset.day) === today) row.dataset.today = '';
});

// Menu filters
const filters = document.querySelectorAll('[data-filter]');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  const want = button.dataset.filter;
  let shown = 0;
  document.querySelectorAll('.menu-part').forEach(part => {
    let inPart = 0;
    part.querySelectorAll('li').forEach(li => {
      const ok = want === 'all' || (li.dataset.diet || '').split(' ').includes(want);
      li.hidden = !ok;
      if (ok) inPart++;
    });
    part.hidden = inPart === 0;
    shown += inPart;
  });
  document.querySelector('[data-count]').textContent = `Showing ${shown} dishes`;
}));

// Booking form
const form = document.querySelector('[data-booking]');
if (form) {
  const { date, time } = form.elements;
  const now = Hours.shopClock(new Date(), Hours.SHOP.timeZone);
  date.min = now.date;

  const message = (field, text) => {
    document.getElementById(field.id + '-error').textContent = text;
    if (text) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !text;
  };

  function checkDate() {
    if (!date.value) return message(date, 'Choose a day.');
    if (date.value < now.date) return message(date, 'That day has passed. Choose a later one.');
    if (Hours.onBreak(date.value)) return message(date, 'We are on our winter break that day. Choose a later one.');
    if (!Hours.slotsOn(date.value).length) return message(date, "We're closed on Mondays and Tuesdays. Choose another day.");
    return message(date, '');
  }

  function fillTimes() {
    const ok = checkDate();
    let times = ok ? Hours.bookingTimes(date.value) : [];
    if (date.value === now.date) times = times.filter(t => t > now.time);
    time.replaceChildren(new Option(times.length ? 'Choose a time' : 'Choose a day first', ''));
    times.forEach(t => time.add(new Option(t, t)));
    time.disabled = !times.length;
  }
  date.addEventListener('change', fillTimes);

  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = form.elements.name;
    const email = form.elements.email;
    const checks = [
      [date, checkDate()],
      [time, message(time, time.value ? '' : 'Choose a time.')],
      [name, message(name, name.value.trim() ? '' : 'Enter your name.')],
      [email, message(email, email.value && email.validity.valid ? '' : 'Enter an email address like name@example.com.')]
    ];
    const result = form.querySelector('.result');
    const wrong = checks.find(c => !c[1]);
    if (wrong) {
      result.textContent = '';
      (wrong[0].disabled ? date : wrong[0]).focus();
      return;
    }
    const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
      .format(new Date(date.value + 'T12:00:00Z'));
    result.textContent = `This is a demo, so nothing was sent. On a real site, the restaurant would now get your request: ${form.elements.people.value}, ${day} at ${time.value}.`;
    result.focus();
  });
}
