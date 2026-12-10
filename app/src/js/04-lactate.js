/* EON Life · lactat en sang (mmol/L) mesurat amb el Lactate Pro 2 (o un altre lactatòmetre) a la sessió.
   Cada sessió pot tenir diverses mesures (en repòs, en acabar els intervals, a la recuperació…), a
   s.feedback.lactate = [{ k, moment, mmol, note }]. Només càlculs, sense pantalla. */

const LACTATE_MOMENTS = [
  { v: 'rest', label: 'En repòs (abans)' },
  { v: 'warm', label: 'Després de l\'escalfament' },
  { v: 'int', label: 'En acabar els intervals' },
  { v: 'end', label: 'En acabar la sessió' },
  { v: 'rec3', label: 'Recuperació 3 min' },
  { v: 'rec5', label: 'Recuperació 5 min' },
  { v: 'other', label: 'Un altre moment' },
];

// Zones orientatives (valors de referència habituals: ~2 mmol/L primer llindar, ~4 mmol/L segon llindar). Els llindars
// de cada persona només es saben amb una prova incremental.
const LACTATE_ZONES = [
  { max: 2, tone: 'ok', label: 'Aeròbic suau', text: 'per sota del primer llindar (~2 mmol/L)' },
  { max: 4, tone: 'neutral', label: 'Entre llindars', text: 'entre ~2 i ~4 mmol/L' },
  { max: 8, tone: 'warn', label: 'Per sobre del llindar', text: 'per sobre de ~4 mmol/L: alta intensitat' },
  { max: Infinity, tone: 'bad', label: 'Molt alt', text: 'més de 8 mmol/L: esforç glucolític màxim' },
];

const Lac = {
  // Rang de lectura del Lactate Pro 2: per sota surt «Lo» i per sobre, «Hi».
  MIN: 0.5, MAX: 25,

  momentLabel(v) { return (LACTATE_MOMENTS.find((m) => m.v === v) || {}).label || 'Mesura'; },

  // Mesures vàlides d'una sessió (amb valor numèric), en l'ordre en què es van apuntar.
  list(s) {
    const raw = ((s && s.feedback) || {}).lactate;
    return (Array.isArray(raw) ? raw : []).map((x) => ({ ...x, v: U.num(x && x.mmol) })).filter((x) => x.v != null && x.v > 0);
  },

  // Avís si el valor és fora del rang de l'aparell (null si és correcte o buit).
  check(mmol) {
    const v = U.num(mmol);
    if (v == null) return null;
    if (v < Lac.MIN) return `El Lactate Pro 2 no llegeix per sota de ${U.fmt(Lac.MIN, 1)} mmol/L (surt «Lo»).`;
    if (v > Lac.MAX) return `El Lactate Pro 2 no llegeix per sobre de ${U.fmt(Lac.MAX, 0)} mmol/L (surt «Hi»). Revisa el valor.`;
    return null;
  },

  zone(mmol) {
    const v = U.num(mmol);
    if (v == null) return null;
    return LACTATE_ZONES.find((z) => v < z.max) || LACTATE_ZONES[LACTATE_ZONES.length - 1];
  },

  // Resum d'una sessió: repòs (la primera mesura en repòs), pic (el valor més alt i quan), la diferència i el detall.
  summary(s) {
    const list = Lac.list(s);
    if (!list.length) return null;
    const rest = list.find((x) => x.moment === 'rest');
    const peak = list.reduce((a, b) => (b.v > a.v ? b : a));
    const recs = list.filter((x) => x.moment === 'rec3' || x.moment === 'rec5');
    const lastRec = recs[recs.length - 1];
    return {
      n: list.length,
      rest: rest ? rest.v : null,
      peak: peak.v, peakMoment: peak.moment,
      delta: rest && peak !== rest ? Math.round((peak.v - rest.v) * 10) / 10 : null,
      // Recuperació: quant baixa del pic a l'última mesura de recuperació (en %).
      clearance: lastRec && lastRec !== peak && peak.v > 0 ? Math.round(((peak.v - lastRec.v) / peak.v) * 100) : null,
      zone: Lac.zone(peak.v),
      text: list.map((x) => `${Lac.momentLabel(x.moment)}${x.note ? ` (${x.note})` : ''}: ${U.fmt(x.v, 1)}`).join(' · '),
    };
  },

  // Una fila per sessió amb lactat: data, pic, repòs, RPE i càrrega (per a les gràfiques de càrrega interna).
  points(sessions) {
    return U.sortBy((sessions || []).filter((s) => s && s.date), 'date').map((s) => {
      const sm = Lac.summary(s);
      if (!sm) return null;
      const f = s.feedback || {};
      return { id: s.id, date: s.date, number: s.number, goal: s.goal || '', peak: sm.peak, rest: sm.rest, peakMoment: sm.peakMoment,
        delta: sm.delta, rpe: U.num(f.rpe), load: Calc.sessionLoad(s), hr: U.num(f.hrAvg), zone: sm.zone };
    }).filter(Boolean);
  },
};
