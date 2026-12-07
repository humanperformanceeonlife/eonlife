/* EON Life · targeta «Lactat» de la sessió: les mesures del Lactate Pro 2 (mmol/L), cadascuna amb el moment en què
   s'ha pres (en repòs, en acabar els intervals, a la recuperació…) i una nota opcional (p. ex. «6 × 3 min a 300 W»).
   Es desen a s.feedback.lactate; els càlculs són a 04-lactate.js. */

function LactateCard({ session, onSet }) {
  const list = Array.isArray((session.feedback || {}).lactate) ? session.feedback.lactate : [];
  const [open, setOpen] = useState(list.length > 0);
  const sm = Lac.summary(session);
  const save = (next) => onSet('lactate', next);
  const add = () => {
    const used = new Set(list.map((x) => x.moment));
    const moment = !list.length ? 'int' : ['rest', 'int', 'rec3', 'rec5', 'end'].find((m) => !used.has(m)) || 'other';
    save([...list, { k: U.uid('L'), moment, mmol: '', note: '' }]);
    setOpen(true);
  };
  const edit = (k, field) => (v) => save(list.map((x) => (x.k === k ? { ...x, [field]: v } : x)));
  const remove = (k) => save(list.filter((x) => x.k !== k));

  if (!open && !list.length) {
    return html`<section class="card lac-card lac-closed" id="se-lac">
      <div class="card-head"><h2 class="h2"><${Icon} name="drop" size=${18} /> Lactat</h2>
        <${Btn} icon="plus" onClick=${add}>Afegeix una mesura de lactat</${Btn}></div>
      <p class="muted small">Opcional. Per apuntar les lectures del Lactate Pro 2 (mmol/L) i veure'n l'evolució a la càrrega interna del pacient.</p>
    </section>`;
  }
  return html`<section class="card lac-card" id="se-lac">
    <div class="card-head"><h2 class="h2"><${Icon} name="drop" size=${18} /> Lactat</h2>
      ${sm && html`<${Pill} tone=${sm.zone.tone}>${U.fmt(sm.peak, 1)} mmol/L · ${sm.zone.label.toLowerCase()}</${Pill}>`}</div>
    <div class="lac-rows">
      ${list.map((x, i) => {
        const warn = Lac.check(x.mmol);
        return html`<div class="lac-row" key=${x.k}>
          <${Field} label=${i === 0 ? 'Moment' : ''} id=${`lac-m-${x.k}`}>
            <${Select} id=${`lac-m-${x.k}`} value=${x.moment} onValue=${edit(x.k, 'moment')} options=${LACTATE_MOMENTS} ariaLabel="Moment de la mesura" />
          </${Field}>
          <${Field} label=${i === 0 ? 'Lactat' : ''} id=${`lac-v-${x.k}`}>
            <${NumInput} id=${`lac-v-${x.k}`} value=${x.mmol} onValue=${edit(x.k, 'mmol')} unit="mmol/L" wide=${true} ariaLabel="Lactat (mmol/L)" />
          </${Field}>
          <${Field} label=${i === 0 ? 'Nota (opcional)' : ''} id=${`lac-n-${x.k}`}>
            <${TextInput} id=${`lac-n-${x.k}`} value=${x.note} onValue=${edit(x.k, 'note')} placeholder="p. ex. 6 × 3 min a 300 W" />
          </${Field}>
          <div class="lac-del"><${Btn} variant="ghost" size="sm" icon="trash" title="Treu aquesta mesura" onClick=${() => remove(x.k)} /></div>
          ${warn && html`<p class="hint warn lac-warn" role="alert">${warn}</p>`}
        </div>`;
      })}
    </div>
    <div class="row-actions"><${Btn} variant="ghost" icon="plus" onClick=${add}>Afegeix una altra mesura</${Btn}></div>
    ${sm && html`<div class="kv-row lac-sum">
      <div class="kv"><span>Pic</span><strong>${U.fmt(sm.peak, 1)} mmol/L</strong><small>${Lac.momentLabel(sm.peakMoment)}</small></div>
      ${sm.rest != null && html`<div class="kv"><span>En repòs</span><strong>${U.fmt(sm.rest, 1)} mmol/L</strong></div>`}
      ${sm.delta != null && html`<div class="kv"><span>Increment</span><strong>+${U.fmt(sm.delta, 1)} mmol/L</strong></div>`}
      ${sm.clearance != null && html`<div class="kv"><span>Recuperació</span><strong>${sm.clearance} %</strong><small>del pic a l'última mesura</small></div>`}
    </div>`}
    <p class="muted small">Zona orientativa del pic: ${sm ? sm.zone.text : 'fins a ~2 mmol/L aeròbic suau, de ~2 a ~4 entre llindars i per sobre de ~4 alta intensitat'}. Els llindars de cada persona només es saben amb una prova incremental.</p>
  </section>`;
}

// Targeta del Resum del pacient: «Càrrega interna · lactat», amb el pic de cada sessió (i el valor en repòs) al costat
// i l'última mesura (amb el seu RPE).
function LactateTrendCard({ p, sessions, inner }) {
  const pts = Lac.points(sessions);
  if (!pts.length) return null;
  const last = pts[pts.length - 1];
  const prev = pts.length > 1 ? pts[pts.length - 2] : null;
  const anyRest = pts.some((x) => x.rest != null);
  return html`<section class=${U.cls('lac-trend', inner ? 'rpeeva-inner' : 'card')}>
    <div class="card-head"><h2 class=${inner ? 'h3' : 'h2'}>Càrrega interna · lactat</h2>
      <${Btn} size="sm" icon="chart" onClick=${() => go('informesessions', p.id)}>Informe complet</${Btn}></div>
    <div class="kv-row">
      <div class="kv"><span>Última mesura · ${U.fmtDate(last.date)}</span><strong>${U.fmt(last.peak, 1)} mmol/L</strong><small>${Lac.momentLabel(last.peakMoment)}</small></div>
      ${prev && html`<div class="kv"><span>Anterior · ${U.fmtDate(prev.date)}</span><strong>${U.fmt(prev.peak, 1)} mmol/L</strong><small>${last.peak === prev.peak ? 'igual' : last.peak > prev.peak ? `↑ ${U.fmt(last.peak - prev.peak, 1)}` : `↓ ${U.fmt(prev.peak - last.peak, 1)}`}</small></div>`}
      ${last.rpe != null && html`<div class="kv"><span>RPE de l'última</span><strong>${U.fmt(last.rpe, 0)}/10</strong>${last.load != null && html`<small>${U.fmt(last.load, 0)} UA</small>`}</div>`}
      <div class="kv"><span>Sessions amb lactat</span><strong>${pts.length}</strong></div>
    </div>
    <${LineChart} series=${[
      { name: 'Lactat pic', color: 'var(--series-2)', points: pts.map((x) => ({ x: x.date, y: x.peak })) },
      ...(anyRest ? [{ name: 'Lactat en repòs', color: 'var(--series-3)', points: pts.map((x) => ({ x: x.date, y: x.rest })) }] : []),
    ]} yMin=${0} yMax=${8} decimals=${1} height=${210} pointLabels=${pts.length <= 12} refs=${[{ y: 2, label: '~2 mmol/L' }, { y: 4, label: '~4 mmol/L' }]}
      ariaLabel="Evolució del lactat de cada sessió" unit="mmol/L" />
    <p class="muted small">Línies discontínues: ~2 i ~4 mmol/L, els llindars de referència habituals (orientatius).</p>
  </section>`;
}
