import test from 'node:test';
import assert from 'node:assert/strict';
import { distribution } from './components/rating-chart.mjs';
import { yearPicker } from './components/year-picker.mjs';
import { airingTime } from './utils/airing-time.mjs';
import { buildIcs } from './utils/calendar.mjs';

test('年份越界和过长列表', () => {
  for (const value of [1999, 2021, 2001.5]) {
    assert.throws(() => yearPicker(null, { min: 2000, max: 2020, value }), RangeError);
  }
  assert.throws(() => yearPicker(null, { min: 1000, max: 2000 }), RangeError);
});

test('票数、空值和星级范围', () => {
  assert.deepEqual(distribution({ 0: 10, 1: 1, 10: 2, 11: 4 }).map(r => r.percent), [33.3, 66.7]);
  assert.equal(distribution({ 5: 0 })[0].percent, 0);
  assert.deepEqual(distribution({}), []);
  assert.throws(() => distribution({ 4: -1 }), RangeError);
});

test('深夜放送与跨年', () => {
  const date = '2026-12-31';
  const event = airingTime(date, '25:30');
  assert.equal(event.beijing, '2027-01-01 00:30');
  assert.equal(event.tokyo, '2027-01-01 01:30');
  assert.equal(airingTime(date, '24:00').beijing, date + ' 23:00');
  assert.deepEqual(airingTime(date, '01:30', {broadcastDay:true}), event);
  assert.equal(airingTime(date, '01:30').beijing, date + ' 00:30');
});

test('闰日和非法输入', () => {
  assert.equal(airingTime('2024-02-29', '29:59').tokyo, '2024-03-01 05:59');
  assert.throws(() => airingTime('2025-02-29', '00:00'), RangeError);
  for (const t of ['30:00', '1:60', '-1:00', '12:1']) {
    assert.throws(() => airingTime('2026-01-01', t), RangeError);
  }
});

const entry = { uid: '1@example.invalid', start: airingTime('2026-12-31','25:30').start,
  summary: 'a,b;c\\d\r\nEND:VEVENT' + '🎬动画'.repeat(30) };

test('UTF-8 折行、文本转义和 UTC 时间', () => {
  const ics = buildIcs([entry], {remind:10});
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(ics.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  assert.ok(ics.replaceAll('\r\n ', '').includes('SUMMARY:a\\,b\\;c\\\\d\\nEND:VEVENT' + '🎬动画'.repeat(30)));
  assert.ok(ics.includes('DTSTART:20261231T163000Z\r\nDTEND:20261231T170000Z'));
  assert.ok(ics.includes('TRIGGER:-PT10M'));
  assert.ok(!buildIcs([entry], {remind:null}).includes('VALARM'));
  assert.ok(buildIcs([entry]).includes('TRIGGER:PT0S'));
});

test('拒绝重复事件、字段注入和无效提醒', () => {
  assert.throws(() => buildIcs([entry, entry]), RangeError);
  assert.throws(() => buildIcs([{ ...entry, uid: 'a\nBEGIN:VEVENT' }]), RangeError);
  assert.throws(() => buildIcs([entry], {remind:-5}), RangeError);
  assert.throws(() => buildIcs([{ ...entry, duration:0 }]), RangeError);
});
