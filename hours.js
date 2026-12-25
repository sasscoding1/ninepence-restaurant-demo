// Opening hours. If you change them here, change the tables in index.html and book.html too.
(function (root) {
  const SHOP = {
    timeZone: 'Europe/London',
    // 0 = Sunday. Each pair is [opens, closes].
    week: {
      0: [['12:00', '16:00']],
      1: [],
      2: [],
      3: [['17:30', '21:30']],
      4: [['12:00', '14:30'], ['17:30', '21:30']],
      5: [['12:00', '14:30'], ['17:30', '22:00']],
      6: [['12:00', '14:30'], ['17:30', '22:00']]
    },
    // First and last closed day.
    breaks: [{ from: '2026-12-24', to: '2027-01-06' }]
  };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // The date and time on the clock in the restaurant, wherever the visitor is.
  function shopClock(now, timeZone) {
    const p = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(now).forEach(x => { p[x.type] = x.value; });
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
  }
  const weekday = date => new Date(date + 'T12:00:00Z').getUTCDay();
  function addDays(date, n) {
    const d = new Date(date + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  const onBreak = (date, shop = SHOP) => shop.breaks.some(b => date >= b.from && date <= b.to);
  const slotsOn = (date, shop = SHOP) => (onBreak(date, shop) ? [] : shop.week[weekday(date)]);

  function status(now, shop = SHOP) {
    const { date, time } = shopClock(now, shop.timeZone);
    const current = slotsOn(date, shop).find(s => time >= s[0] && time < s[1]);
    if (current) return { open: true, text: `Open now, until ${current[1]}` };
    const later = slotsOn(date, shop).find(s => time < s[0]);
    if (later) return { open: false, text: `Closed now, open today at ${later[0]}` };
    for (let i = 1; i < 60; i++) {
      const d = addDays(date, i);
      const slots = slotsOn(d, shop);
      if (slots.length) {
        const label = i === 1 ? 'tomorrow' : new Intl.DateTimeFormat('en-GB', {
          timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long'
        }).format(new Date(d + 'T12:00:00Z'));
        const why = onBreak(date, shop) ? 'On our winter break' : 'Closed now';
        return { open: false, text: `${why}, open ${label} at ${slots[0][0]}` };
      }
    }
    return { open: false, text: 'Closed for now' };
  }

  // Booking times every 30 minutes, the last one an hour before closing.
  function bookingTimes(date, shop = SHOP) {
    const mins = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
    const out = [];
    slotsOn(date, shop).forEach(([a, b]) => {
      for (let m = mins(a); m <= mins(b) - 60; m += 30) {
        out.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
      }
    });
    return out;
  }

  const api = { SHOP, DAYS, shopClock, weekday, addDays, onBreak, slotsOn, status, bookingTimes };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Hours = api;
})(this);
