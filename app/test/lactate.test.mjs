import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from './load-core.mjs';

const ses = (date, lactate, fb = {}) => ({ id: `s-${date}`, date, number: 1, status: 'feta', wellness: {}, blocks: [], feedback: { rpe: '8', duration: '45', ...fb, lactate } });

test('Lactat: resum de la sessió (repòs, pic, increment, recuperació i zona)', () => {
  const { Lac } = loadCore();
  const s = ses('2026-12-07', [
    { k: 'a', moment: 'rest', mmol: '1,2', note: '' },
    { k: 'b', moment: 'int', mmol: '5,9', note: '6 × 3 min' },
    { k: 'c', moment: 'rec3', mmol: '4.1', note: '' },
    { k: 'd', moment: 'end', mmol: '', note: 'sense valor' },
  ]);
  const x = Lac.summary(s);
  assert.equal(x.n, 3);
  assert.equal(x.rest, 1.2);
  assert.equal(x.peak, 5.9);
  assert.equal(x.peakMoment, 'int');
  assert.equal(x.delta, 4.7);
  assert.equal(x.clearance, 31);
  assert.equal(x.zone.label, 'Per sobre del llindar');
  assert.match(x.text, /En acabar els intervals \(6 × 3 min\): 5,9/);
  assert.equal(Lac.summary(ses('2026-12-07', [])), null);
  assert.equal(Lac.summary({ feedback: {} }), null);
});

test('Lactat: zones orientatives i rang del Lactate Pro 2', () => {
  const { Lac } = loadCore();
  assert.equal(Lac.zone(1.5).label, 'Aeròbic suau');
  assert.equal(Lac.zone(3).label, 'Entre llindars');
  assert.equal(Lac.zone(5.9).label, 'Per sobre del llindar');
  assert.equal(Lac.zone(11).label, 'Molt alt');
  assert.equal(Lac.zone(''), null);
  assert.equal(Lac.check('5.9'), null);
  assert.match(Lac.check('0.3'), /Lo/);
  assert.match(Lac.check('30'), /Hi/);
});

test('Lactat: columnes del full, punts per a la gràfica i informe d\'evolució', () => {
  const { Lac, Flat, Evol } = loadCore();
  const a = ses('2026-11-30', [{ k: 'a', moment: 'int', mmol: '6.8' }]);
  const b = ses('2026-12-07', [{ k: 'a', moment: 'rest', mmol: '1.1' }, { k: 'b', moment: 'int', mmol: '5.9' }], { rpe: '7' });
  const o = Flat.session(b, { firstName: 'Anna', lastName: 'X' }, {});
  assert.equal(o['Lactat pic (mmol/L)'], 5.9);
  assert.equal(o['Lactat en repòs (mmol/L)'], 1.1);
  assert.equal(o['Lactat increment (mmol/L)'], 4.8);
  assert.equal(o['Lactat pic · moment'], 'En acabar els intervals');
  const empty = Flat.session(ses('2026-12-01', []), { firstName: 'Anna' }, {});
  assert.equal(empty['Lactat pic (mmol/L)'], '');
  const pts = Lac.points([b, a, ses('2026-12-01', [])]);
  assert.equal(JSON.stringify(pts.map((p) => [p.date, p.peak, p.rpe])), JSON.stringify([['2026-11-30', 6.8, 8], ['2026-12-07', 5.9, 7]]));
  const ev = Evol.sessions([a, b]);
  assert.equal(ev.lactate.n, 2);
  assert.equal(Math.round(ev.lactate.avg * 100) / 100, 6.35);
  // Una sessió només amb lactat (sense RPE ni wellness) també surt a l'informe.
  const only = Evol.sessions([ses('2026-12-02', [{ k: 'a', moment: 'int', mmol: '4' }], { rpe: '' })]);
  assert.equal(only.rows.length, 1);
});

test('Lactat: la demo té mesures en algunes sessions', () => {
  const { Lac, makeDemoData } = loadCore();
  const db = makeDemoData();
  const withLac = Object.values(db.sessions).filter((s) => Lac.summary(s));
  assert.ok(withLac.length >= 4, `sessions amb lactat: ${withLac.length}`);
});
