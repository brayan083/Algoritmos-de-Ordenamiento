import { useState, useEffect, useRef } from "react";

// ── Pseudocode definitions ─────────────────────────────────────────────────────
const QS_LINES = [
  { id: 'qs_h', text: 'QuickSort(S, inicio, fin)',     header: true },
  { id: 'qs1',  text: 'si inicio < fin',               hl: ['qs-enter','qs-base'] },
  { id: 'qs2',  text: '  p ← pivot(S, inicio, fin)',   hl: ['pivot-init','pivot-k-scan','pivot-k-end','pivot-l-scan','pivot-l-end','pivot-swap','pivot-inner-k','pivot-inner-l','pivot-final','pivot-done'] },
  { id: 'qs3',  text: '  QuickSort(S, inicio, p − 1)', hl: ['qs-split'] },
  { id: 'qs4',  text: '  QuickSort(S, p + 1, fin)',    hl: ['qs-split'] },
  { id: 'qs5',  text: 'fin si',                         hl: ['qs-base'] },
];

const PV_LINES = [
  { id: 'pv_h',  text: 'Pivot(S, inicio, fin)',              header: true },
  { id: 'pv1',   text: 'p ← S[inicio]',                     hl: ['pivot-init'] },
  { id: 'pv2',   text: 'k ← inicio + 1',                    hl: ['pivot-init'] },
  { id: 'pv3',   text: 'l ← fin',                           hl: ['pivot-init'] },
  { id: 'pv4',   text: 'mientras S[k] ≤ p  Y  k < fin',     hl: ['pivot-k-scan','pivot-k-end'] },
  { id: 'pv5',   text: '  k ← k + 1',                       hl: ['pivot-k-scan'] },
  { id: 'pv6',   text: 'mientras S[l] > p',                  hl: ['pivot-l-scan','pivot-l-end'] },
  { id: 'pv7',   text: '  l ← l − 1',                       hl: ['pivot-l-scan'] },
  { id: 'pv8',   text: 'mientras k < l',                     hl: ['pivot-swap','pivot-inner-k','pivot-inner-l'] },
  { id: 'pv9',   text: '  aux ← S[k]',                      hl: ['pivot-swap'] },
  { id: 'pv10',  text: '  S[k] ← S[l]',                     hl: ['pivot-swap'] },
  { id: 'pv11',  text: '  S[l] ← aux',                      hl: ['pivot-swap'] },
  { id: 'pv12',  text: '  mientras S[k] ≤ p',               hl: ['pivot-inner-k'] },
  { id: 'pv13',  text: '    k ← k + 1',                     hl: ['pivot-inner-k'] },
  { id: 'pv14',  text: '  mientras S[l] > p',               hl: ['pivot-inner-l'] },
  { id: 'pv15',  text: '    l ← l − 1',                     hl: ['pivot-inner-l'] },
  { id: 'pv16',  text: 'fin mientras',                       hl: [] },
  { id: 'pv17',  text: 'aux ← S[inicio]',                   hl: ['pivot-final'] },
  { id: 'pv18',  text: 'S[inicio] ← S[l]',                  hl: ['pivot-final'] },
  { id: 'pv19',  text: 'S[l] ← aux',                        hl: ['pivot-final'] },
  { id: 'pv20',  text: 'devolver l',                         hl: ['pivot-done'] },
];

// ── Step generator ─────────────────────────────────────────────────────────────
function generateSteps(initArr) {
  const steps = [];
  const arr = [...initArr];
  const sorted = new Set();
  const callStack = [];

  function snap(type, lo, hi, extra = {}) {
    steps.push({
      arr: [...arr], type, lo, hi,
      pVal:         extra.pVal         ?? null,
      pivotInitPos: extra.pivotInitPos ?? null,
      k:            extra.k            ?? null,
      l:            extra.l            ?? null,
      fp:           extra.fp           ?? null,   // final pivot position
      sorted:       new Set(sorted),
      stack:        callStack.map(x => ({ ...x })),
      desc:         extra.desc         ?? '',
    });
  }

  function pivot(lo, hi) {
    const pVal = arr[lo];
    let k = lo + 1;
    let l = hi;

    snap('pivot-init', lo, hi, { pVal, pivotInitPos: lo, k, l,
      desc: `Pivot inicia: p = S[${lo}] = ${pVal},  k = ${k},  l = ${l}` });

    // ── Scan k rightward ─────────────────────────────────────────────────
    while (k < hi && arr[k] <= pVal) {
      snap('pivot-k-scan', lo, hi, { pVal, pivotInitPos: lo, k, l,
        desc: `S[${k}]=${arr[k]} ≤ p=${pVal}  y  k=${k}<fin=${hi}  →  k++` });
      k++;
    }
    snap('pivot-k-end', lo, hi, { pVal, pivotInitPos: lo, k, l,
      desc: k >= hi
        ? `Fin scan-k: k=${k} (k ≥ fin, condición k<fin falsa)`
        : `Fin scan-k: k=${k}  (S[${k}]=${arr[k]} > p=${pVal})` });

    // ── Scan l leftward ──────────────────────────────────────────────────
    while (arr[l] > pVal) {
      snap('pivot-l-scan', lo, hi, { pVal, pivotInitPos: lo, k, l,
        desc: `S[${l}]=${arr[l]} > p=${pVal}  →  l--` });
      l--;
    }
    snap('pivot-l-end', lo, hi, { pVal, pivotInitPos: lo, k, l,
      desc: `Fin scan-l: l=${l}  (S[${l}]=${arr[l]} ≤ p=${pVal})` });

    // ── Main while k < l ─────────────────────────────────────────────────
    while (k < l) {
      snap('pivot-swap', lo, hi, { pVal, pivotInitPos: lo, k, l,
        desc: `k=${k} < l=${l}  →  intercambiar S[${k}]=${arr[k]} ↔ S[${l}]=${arr[l]}` });
      [arr[k], arr[l]] = [arr[l], arr[k]];
      snap('pivot-swap', lo, hi, { pVal, pivotInitPos: lo, k, l,
        desc: `Intercambio hecho: S[${k}]=${arr[k]}, S[${l}]=${arr[l]}` });

      // inner k scan
      while (k <= hi && arr[k] <= pVal) {
        snap('pivot-inner-k', lo, hi, { pVal, pivotInitPos: lo, k, l,
          desc: `S[${k}]=${arr[k]} ≤ p=${pVal}  →  k++` });
        k++;
      }
      // inner l scan
      while (l >= lo && arr[l] > pVal) {
        snap('pivot-inner-l', lo, hi, { pVal, pivotInitPos: lo, k, l,
          desc: `S[${l}]=${arr[l]} > p=${pVal}  →  l--` });
        l--;
      }
    }

    // ── Final swap: place pivot ──────────────────────────────────────────
    snap('pivot-final', lo, hi, { pVal, pivotInitPos: lo, k, l,
      desc: `Intercambio final: S[inicio=${lo}]=${arr[lo]} ↔ S[l=${l}]=${arr[l]}` });
    [arr[lo], arr[l]] = [arr[l], arr[lo]];
    sorted.add(l);
    snap('pivot-done', lo, hi, { pVal: arr[l], pivotInitPos: lo, k, l, fp: l,
      desc: `✅ Pivot ${arr[l]} colocado en posición final ${l}` });

    return l;
  }

  function qs(lo, hi) {
    callStack.push({ lo, hi });
    snap('qs-enter', lo, hi, {
      desc: `QuickSort(S, ${lo}, ${hi})  —  ${lo < hi ? `inicio < fin ✓` : `caso base`}` });

    if (lo < hi) {
      const p = pivot(lo, hi);
      snap('qs-split', lo, hi, { fp: p,
        desc: `Pivot en pos ${p}  →  izq [${lo}..${p-1}]  |  🔵[${p}]=${arr[p]}  |  der [${p+1}..${hi}]` });
      callStack.pop();
      qs(lo, p - 1);
      qs(p + 1, hi);
    } else {
      if (lo === hi) sorted.add(lo);
      snap('qs-base', lo, hi, {
        desc: lo === hi
          ? `Caso base: [${arr[lo]}] — un elemento, ya ordenado`
          : `Caso base: rango vacío [${lo}..${hi}]` });
      callStack.pop();
    }
  }

  qs(0, arr.length - 1);
  steps.push({
    arr: [...arr], type: 'done', lo: 0, hi: arr.length - 1,
    pVal: null, pivotInitPos: null, k: null, l: null, fp: null,
    sorted: new Set(Array.from({ length: arr.length }, (_, i) => i)),
    stack: [], desc: '🎉 ¡Arreglo completamente ordenado!',
  });
  return steps;
}

// ── Colors ────────────────────────────────────────────────────────────────────
const CELL_THEME = {
  sorted:   { bg: '#052e16', bord: '#22c55e', txt: '#4ade80' },
  pivot:    { bg: '#2e1065', bord: '#a855f7', txt: '#d8b4fe' },
  'k-ptr':  { bg: '#0c2a4a', bord: '#3b82f6', txt: '#93c5fd' },
  'l-ptr':  { bg: '#431407', bord: '#f97316', txt: '#fdba74' },
  'kl-ptr': { bg: '#1a1800', bord: '#facc15', txt: '#fef08a' },
  active:   { bg: '#0a1422', bord: '#1e3a5f', txt: '#64748b' },
  inactive: { bg: '#04080f', bord: '#0a1220', txt: '#1a2535' },
};

// ── Cell ──────────────────────────────────────────────────────────────────────
function Cell({ value, index, role }) {
  const s = CELL_THEME[role] || CELL_THEME.active;
  const glow = !['active','inactive'].includes(role);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, transition: 'all 0.3s' }}>
      <div style={{
        width: 38, height: 38,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, fontWeight: 700,
        background: s.bg, color: s.txt,
        border: `2.5px solid ${s.bord}`,
        borderRadius: 7,
        boxShadow: glow ? `0 0 12px ${s.bord}77` : 'none',
        transform: glow ? 'scale(1.05)' : 'scale(1)',
        transition: 'all 0.3s ease',
      }}>
        {value}
      </div>
      <div style={{ fontSize: 9.5, color: s.bord, fontWeight: 700, transition: 'color 0.3s' }}>
        {index}
      </div>
    </div>
  );
}

// ── Pointer row ───────────────────────────────────────────────────────────────
function PointerRow({ n, k, l, pivotInitPos }) {
  return (
    <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
      {Array.from({ length: n }, (_, i) => {
        const labels = [];
        if (i === pivotInitPos) labels.push({ t: 'inicio', c: '#a855f7' });
        if (i === k && i === l) labels.push({ t: 'k=l', c: '#facc15' });
        else {
          if (i === k) labels.push({ t: 'k', c: '#3b82f6' });
          if (i === l) labels.push({ t: 'l', c: '#f97316' });
        }
        return (
          <div key={i} style={{
            width: 38, fontSize: 9, fontWeight: 800, textAlign: 'center',
            lineHeight: 1.2,
            transition: 'all 0.3s',
          }}>
            {labels.map((lb, li) => (
              <div key={li} style={{ color: lb.c }}>{lb.t}</div>
            ))}
            {labels.length === 0 && <div style={{ color: 'transparent' }}>·</div>}
          </div>
        );
      })}
    </div>
  );
}

// ── Pseudocode line ───────────────────────────────────────────────────────────
function PLine({ line, stepType, isPivot }) {
  if (line.header) return (
    <div style={{
      color: isPivot ? '#fb923c' : '#7dd3fc',
      fontWeight: 800, fontSize: 12,
      padding: '3px 0', borderBottom: '1px solid #1e3a5f', marginBottom: 3,
    }}>
      {line.text}
    </div>
  );
  const isActive = line.hl?.includes(stepType);
  const accent = isPivot ? '#fb923c' : '#60a5fa';
  const accentBg = isPivot ? '#2a1000' : '#0d2240';
  return (
    <div style={{
      padding: '2px 5px',
      background: isActive ? accentBg : 'transparent',
      color: isActive ? (isPivot ? '#fdba74' : '#93c5fd') : '#1e3a5f',
      borderLeft: isActive ? `3px solid ${accent}` : '3px solid transparent',
      borderRadius: 3,
      fontSize: 11, fontFamily: 'monospace', whiteSpace: 'pre',
      transition: 'all 0.3s',
    }}>
      {line.text}
    </div>
  );
}

// ── Call stack ────────────────────────────────────────────────────────────────
function CallStack({ stack }) {
  return (
    <div style={{
      background: '#04090f', border: '1px solid #1e3a5f',
      borderRadius: 8, padding: '8px 10px', marginTop: 8,
    }}>
      <div style={{ color: '#60a5fa', fontWeight: 800, fontSize: 11, marginBottom: 4 }}>
        Pila de llamadas
      </div>
      {stack.length === 0
        ? <div style={{ color: '#1e3a5f', fontSize: 11 }}>vacía</div>
        : stack.map((c, i) => (
          <div key={i} style={{
            fontSize: 11, fontFamily: 'monospace',
            color: i === stack.length - 1 ? '#93c5fd' : '#1e3a5f',
            marginLeft: i * 12,
            transition: 'all 0.3s',
          }}>
            {i === stack.length - 1 ? '▶ ' : '· '}QS(S, {c.lo}, {c.hi})
          </div>
        ))
      }
    </div>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
function Btn({ onClick, children, bg = '#0d1f3c', color = '#f1f5f9' }) {
  return (
    <button onClick={onClick} style={{
      background: bg, color, border: 'none', borderRadius: 8,
      padding: '7px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 700,
    }}>
      {children}
    </button>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function QuickSortVisualizer() {
  const [inp, setInp]     = useState("5, 3, 8, 4, 2, 7, 1, 6");
  const [steps, setSteps] = useState([]);
  const [si, setSi]       = useState(0);
  const [play, setPlay]   = useState(false);
  const [spd, setSpd]     = useState(800);
  const timer = useRef(null);

  function start() {
    const arr = inp.split(/[,\s]+/).map(Number).filter(v => !isNaN(v) && v > 0).slice(0, 8);
    if (arr.length < 2) return;
    setSteps(generateSteps(arr));
    setSi(0); setPlay(false);
  }

  useEffect(() => {
    if (!play) { clearInterval(timer.current); return; }
    timer.current = setInterval(() => {
      setSi(p => { if (p >= steps.length - 1) { setPlay(false); return p; } return p + 1; });
    }, spd);
    return () => clearInterval(timer.current);
  }, [play, spd, steps.length]);

  const cur = steps[si] ?? null;
  const pct = steps.length > 1 ? Math.round(si / (steps.length - 1) * 100) : 0;

  function getRole(cur, i) {
    if (!cur) return 'active';
    const { sorted, lo, hi, pivotInitPos, k, l } = cur;
    if (sorted.has(i))               return 'sorted';
    if (i < lo || i > hi)            return 'inactive';
    if (pivotInitPos !== null && i === pivotInitPos && k !== null) return 'pivot';
    if (k !== null && l !== null && i === k && i === l) return 'kl-ptr';
    if (k !== null && i === k)        return 'k-ptr';
    if (l !== null && i === l)        return 'l-ptr';
    return 'active';
  }

  const isPivot  = cur?.type?.startsWith('pivot') ?? false;
  const isDone   = cur?.type === 'done';
  const phaseLabel = isDone ? '✅ ORDENADO' : isPivot ? '⚙ PIVOT' : '📂 QUICKSORT';
  const phaseColor = isDone ? '#22c55e' : isPivot ? '#fb923c' : '#60a5fa';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg,#020609 0%,#081422 60%,#020609 100%)',
      color: '#f1f5f9',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: '16px 12px',
    }}>

      {/* ── Header ── */}
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <h1 style={{
          fontSize: 22, fontWeight: 900, margin: 0,
          background: 'linear-gradient(90deg,#a855f7,#3b82f6,#fb923c)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          QuickSort — Visualizador Interactivo
        </h1>
        <p style={{ color: '#1e3a5f', fontSize: 11, margin: '3px 0 0' }}>
          Divide y vencerás · O(n log n) promedio
        </p>
      </div>

      {/* ── Input ── */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        <input
          value={inp} onChange={e => setInp(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && start()}
          style={{
            background: '#0a1628', border: '1.5px solid #1e3a5f', color: '#93c5fd',
            borderRadius: 8, padding: '7px 12px', fontSize: 13, width: 250, outline: 'none',
          }}
          placeholder="Máx 8 números separados por coma"
        />
        <Btn onClick={() => setInp(Array.from({ length: 8 }, () => Math.floor(Math.random() * 50) + 1).join(', '))}>
          🎲 Aleatorio
        </Btn>
        <Btn onClick={start} bg="#6d28d9" color="#fff">▶ Visualizar</Btn>
      </div>

      {/* ── Phase badge ── */}
      {cur && (
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <span style={{
            display: 'inline-block', padding: '4px 18px', borderRadius: 20,
            fontSize: 12, fontWeight: 800,
            background: `${phaseColor}22`, color: phaseColor,
            border: `1.5px solid ${phaseColor}`,
            boxShadow: `0 0 10px ${phaseColor}44`,
            transition: 'all 0.35s',
          }}>
            {phaseLabel}
          </span>
        </div>
      )}

      {/* ── Main 2-column layout ── */}
      {cur && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>

          {/* ── Left: array + pointers + call stack ── */}
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <div style={{
              background: '#04090f', border: '1px solid #1e3a5f',
              borderRadius: 10, padding: '14px 16px',
            }}>
              {/* Array cells */}
              <div style={{ overflowX: 'auto' }}>
                <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
                  {cur.arr.map((v, i) => (
                    <Cell key={i} value={v} index={i} role={getRole(cur, i)} />
                  ))}
                </div>
              </div>

              {/* Pointer row */}
              {cur.k !== null && (
                <div style={{ overflowX: 'auto', marginTop: 2 }}>
                  <PointerRow n={cur.arr.length} k={cur.k} l={cur.l} pivotInitPos={cur.pivotInitPos} />
                </div>
              )}

              {/* Range info bar */}
              <div style={{
                marginTop: 12, padding: '6px 10px',
                background: '#070f1c', borderRadius: 7,
                fontSize: 11, display: 'flex', gap: 16, flexWrap: 'wrap',
              }}>
                <span style={{ color: '#334155' }}>
                  Subarray: <b style={{ color: '#60a5fa' }}>[{cur.lo}..{cur.hi}]</b>
                </span>
                {cur.pVal !== null && (
                  <span style={{ color: '#334155' }}>
                    Pivot p: <b style={{ color: '#a855f7' }}>{cur.pVal}</b>
                    <span style={{ color: '#475569' }}> (en S[{cur.pivotInitPos}])</span>
                  </span>
                )}
                {cur.k !== null && (
                  <span style={{ color: '#334155' }}>
                    k: <b style={{ color: '#3b82f6' }}>{cur.k}</b>
                  </span>
                )}
                {cur.l !== null && (
                  <span style={{ color: '#334155' }}>
                    l: <b style={{ color: '#f97316' }}>{cur.l}</b>
                  </span>
                )}
                {cur.fp !== null && (
                  <span style={{ color: '#334155' }}>
                    pos. final pivot: <b style={{ color: '#22c55e' }}>{cur.fp}</b>
                  </span>
                )}
              </div>
            </div>

            {/* Call stack */}
            <CallStack stack={cur.stack} />

            {/* Legend */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {[
                ['#22c55e', 'Ordenado'],
                ['#a855f7', 'Pivot / inicio'],
                ['#3b82f6', 'k  (avanza →)'],
                ['#f97316', 'l  (retrocede ←)'],
                ['#facc15', 'k = l'],
                ['#1e3a5f', 'Activo'],
                ['#0a1220', 'Fuera de rango'],
              ].map(([c, label]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
                  <span style={{ color: '#334155' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: pseudocode + variables ── */}
          <div style={{ width: 480, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>

            {/* QuickSort pseudocode — full width */}
            <div style={{
              background: '#04090f',
              border: `1.5px solid ${!isPivot && !isDone ? '#3b82f6' : '#1e3a5f'}`,
              borderRadius: 8, padding: '8px 10px',
              boxShadow: !isPivot && !isDone ? '0 0 12px #3b82f644' : 'none',
              transition: 'all 0.3s',
            }}>
              {QS_LINES.map(l => <PLine key={l.id} line={l} stepType={cur.type} isPivot={false} />)}
            </div>

            {/* Variables (left) + Pivot pseudocode (right) — side by side */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>

              {/* Variables panel */}
              <div style={{
                width: 148, flexShrink: 0,
                background: '#04090f', border: '1px solid #1e3a5f',
                borderRadius: 8, padding: '8px 10px',
                fontSize: 11, fontFamily: 'monospace',
              }}>
                <div style={{ color: '#60a5fa', fontWeight: 800, marginBottom: 5 }}>📌 Variables</div>
                {[
                  ['inicio', cur.lo, '#60a5fa'],
                  ['fin',    cur.hi, '#60a5fa'],
                  ...(cur.pVal !== null ? [['p', cur.pVal, '#d8b4fe']]           : []),
                  ...(cur.k !== null    ? [['k', cur.k,    '#93c5fd']]            : []),
                  ...(cur.l !== null    ? [['l', cur.l,    '#fdba74']]            : []),
                  ...(cur.fp !== null   ? [['pos.pivot', cur.fp, '#4ade80']]      : []),
                ].map(([name, val, col]) => (
                  <div key={name} style={{ color: '#334155', marginBottom: 3 }}>
                    {name} ={' '}
                    <span style={{ color: col, fontWeight: 700 }}>{val}</span>
                  </div>
                ))}
                <div style={{ color: '#334155', marginTop: 5, borderTop: '1px solid #1e3a5f', paddingTop: 5 }}>
                  S[{cur.lo}..{cur.hi}]:
                  <div style={{ color: '#fde68a', marginTop: 2, wordBreak: 'break-all' }}>
                    [{cur.arr.slice(cur.lo, cur.hi + 1).join(', ')}]
                  </div>
                </div>
              </div>

              {/* Pivot pseudocode */}
              <div style={{
                flex: 1, minWidth: 0,
                background: '#04090f',
                border: `1.5px solid ${isPivot ? '#fb923c' : '#1e3a5f'}`,
                borderRadius: 8, padding: '8px 10px',
                boxShadow: isPivot ? '0 0 12px #fb923c44' : 'none',
                transition: 'all 0.3s',
              }}>
                {PV_LINES.map(l => <PLine key={l.id} line={l} stepType={cur.type} isPivot={true} />)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Step description ── */}
      {cur && (
        <div style={{
          margin: '10px auto 8px', maxWidth: 900,
          background: '#04090f', border: '1px solid #1e3a5f',
          borderRadius: 10, padding: '9px 16px',
          fontSize: 13, color: '#cbd5e1', textAlign: 'center',
          minHeight: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <span style={{ color: '#1e3a5f', fontSize: 11 }}>Paso {si + 1}/{steps.length} ·</span>
          {cur.desc}
        </div>
      )}

      {/* ── Progress bar ── */}
      {cur && (
        <div style={{ maxWidth: 900, margin: '0 auto 8px', height: 3, background: '#0d1f3c', borderRadius: 2 }}>
          <div style={{
            width: `${pct}%`, height: '100%',
            background: 'linear-gradient(90deg,#a855f7,#3b82f6,#fb923c)',
            borderRadius: 2, transition: 'width 0.3s',
          }} />
        </div>
      )}

      {/* ── Controls ── */}
      {cur && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
          <Btn onClick={() => { setPlay(false); setSi(0); }}>⏮</Btn>
          <Btn onClick={() => { setPlay(false); setSi(p => Math.max(0, p - 1)); }}>◀ Anterior</Btn>
          <Btn
            onClick={() => setPlay(p => !p)}
            bg={play ? '#7f1d1d' : '#14532d'}
            color={play ? '#fca5a5' : '#86efac'}
          >
            {play ? '⏸ Pausar' : '▶ Reproducir'}
          </Btn>
          <Btn onClick={() => { setPlay(false); setSi(p => Math.min(steps.length - 1, p + 1)); }}>Siguiente ▶</Btn>
          <Btn onClick={() => { setPlay(false); setSi(steps.length - 1); }}>⏭</Btn>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 10, color: '#1e3a5f' }}>Lento</span>
            <input type="range" min={100} max={1400} step={50} value={1500 - spd}
              onChange={e => setSpd(1500 - Number(e.target.value))} style={{ width: 90 }} />
            <span style={{ fontSize: 10, color: '#1e3a5f' }}>Rápido</span>
          </div>
        </div>
      )}

      {!cur && (
        <div style={{ textAlign: 'center', color: '#1e3a5f', marginTop: 60, fontSize: 15 }}>
          👆 Pulsa <b style={{ color: '#6d28d9' }}>Visualizar</b> para comenzar
        </div>
      )}
    </div>
  );
}
