const test = require('node:test');
const assert = require('node:assert');
const H = require('../hours.js');
const at = s => H.status(new Date(s));

test('open during a sitting, shows closing time', () => {
  assert.deepEqual(at('2027-01-08T12:30:00Z'), { open: true, text: 'Open now, until 14:30' });
});
test('between lunch and dinner', () => {
  assert.equal(at('2027-01-08T15:00:00Z').text, 'Closed now, open today at 17:30');
});
test('closing minute counts as closed', () => {
  assert.equal(at('2027-01-08T14:30:00Z').open, false);
});
test('late Friday points to tomorrow', () => {
  assert.equal(at('2027-01-08T22:30:00Z').text, 'Closed now, open tomorrow at 12:00');
});
test('Monday skips to Wednesday', () => {
  assert.equal(at('2027-01-11T10:00:00Z').text, 'Closed now, open Wednesday 13 January at 17:30');
});
test('winter break', () => {
  assert.equal(at('2026-12-25T10:00:00Z').text, 'On our winter break, open Thursday 7 January at 12:00');
});
test('uses the restaurant clock in summer time', () => {
  assert.equal(at('2027-07-02T11:15:00Z').open, true);
});
test('booking times stop an hour before closing', () => {
  assert.deepEqual(H.bookingTimes('2027-01-10'), ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00']);
  assert.deepEqual(H.bookingTimes('2027-01-11'), []);
  assert.deepEqual(H.bookingTimes('2026-12-26'), []);
});
