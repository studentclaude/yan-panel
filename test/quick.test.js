'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseQuick } = require('../renderer/quick.js');

const TODAY = '2026-12-03'; // Perşembe

test('yalın başlık', () => {
  const r = parseQuick('süt al', TODAY);
  assert.equal(r.title, 'süt al');
  assert.equal(r.due, null);
  assert.equal(r.prio, null);
});

test('yarın + saat + etiket + öncelik', () => {
  const r = parseQuick('yarın 15:00 toplantı #iş !!', TODAY);
  assert.deepEqual(r, { title: 'toplantı', due: '2026-12-04', time: '15:00', prio: 2, tag: 'iş', repeat: '' });
});

test('bugün ve "saat N"', () => {
  const r = parseQuick('bugün saat 9 spor', TODAY);
  assert.equal(r.due, TODAY);
  assert.equal(r.time, '09:00');
  assert.equal(r.title, 'spor');
});

test('gün adı bir sonraki o güne gider (bugünse +7)', () => {
  assert.equal(parseQuick('cuma rapor', TODAY).due, '2026-12-04');
  assert.equal(parseQuick('perşembe rapor', TODAY).due, '2026-12-10');
  assert.equal(parseQuick('pazartesi rapor', TODAY).due, '2026-12-07');
});

test('gg.aa tarihi: geçmişse gelecek yıla atar', () => {
  assert.equal(parseQuick('25.12 hazırlık', TODAY).due, '2026-12-25');
  assert.equal(parseQuick('01.03 vergi', TODAY).due, '2027-03-01');
  assert.equal(parseQuick('01.03.2030 vergi', TODAY).due, '2030-03-01');
});

test('geçersiz tarih/saat yok sayılır', () => {
  assert.equal(parseQuick('32.13 x', TODAY).due, null);
  assert.equal(parseQuick('25:99 x', TODAY).time, '');
});

test('+Ng, öbür gün, tekrar', () => {
  assert.equal(parseQuick('+3g fatura', TODAY).due, '2026-12-06');
  assert.equal(parseQuick('öbür gün x', TODAY).due, '2026-12-05');
  assert.equal(parseQuick('her hafta spor', TODAY).repeat, 'weekly');
  assert.equal(parseQuick('her ay kira', TODAY).repeat, 'monthly');
});

test('öncelik biçimleri', () => {
  assert.equal(parseQuick('a !', TODAY).prio, 1);
  assert.equal(parseQuick('a !!!', TODAY).prio, 2);
  assert.equal(parseQuick('a !yüksek', TODAY).prio, 2);
  assert.equal(parseQuick('a !orta', TODAY).prio, 1);
});

test('Türkçe büyük harf: BUGÜN, YARIN', () => {
  assert.equal(parseQuick('YARIN rapor', TODAY).due, '2026-12-04');
});
