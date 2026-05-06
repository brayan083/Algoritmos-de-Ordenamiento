import { useState, useEffect, useRef } from "react";

// ── Pseudocode ────────────────────────────────────────────────────────────────
const BS_LINES = [
  { id: 'bs_h', text: 'BubbleSort(S, n)',                  header: true },
  { id: 'bs1',  text: 'para i = 0 hasta n − 2',            hl: ['outer-loop', 'pass-done'] },
  { id: 'bs2',  text: '  para j = 0 hasta n − 2 − i',      hl: ['compare', 'no-swap', 'swap', 'swapped'] },
  { id: 'bs3',  text: '    si S[j] > S[j+1]',              hl: ['compare', 'no-swap'] },
  { id: 'bs4',  text: '      aux ← S[j]',                  hl: ['swap'] },
  { id: 'bs5',  text: '      S[j] ← S[j+1]',               hl: ['swap', 'swapped'] },
  { id: 'bs6',  text: '      S[j+1] ← aux',                hl: ['swap', 'swapped'] },
  { id: 'bs7',  text: '    fin si',                         hl: ['no-swap', 'swapped'] },
  { id: 'bs8',  text: '  fin para',                         hl: ['pass-done'] },
  { id: 'bs9',  text: 'fin para',                           hl: [] },
];

// ── Step generator ────────────────────────────────────────────────────────────
function generateSteps(initArr) {
  const steps = [];
  const arr = [...initArr];
  const n = arr.length;
  const sorted = new Set();

  function snap(type, i, j, extra = {}) {
    steps.push({
      arr: [...arr], type, n,
      i: i ?? null,
      j: j ?? null,
      aux: extra.aux ?? null,
      sorted: new Set(sorted),
      desc: extra.desc ?? '',
    });
  }

  for (let i = 0; i <= n - 2; i++) {
    snap('outer-loop', i, null, {
      desc: `Pasada ${i + 1}/${n - 1}: i = ${i}  —  se compara hasta j = ${n - 2 - i}` });

    for (let j = 0; j <= n - 2 - i; j++) {
      const gt = arr[j] > arr[j + 1];
      snap('compare', i, j, {
        desc: `¿S[${j}]=${arr[j]} > S[${j+1}]=${arr[j+1]}?  →  ${gt ? 'SÍ → intercambiar' : 'NO → continuar'}` });

      if (gt) {
        const aux = arr[j];
        snap('swap', i, j, { aux,
          desc: `aux = ${aux}  ·  S[${j}] ← ${arr[j+1]}  ·  S[${j+1}] ← ${aux}` });
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        snap('swapped', i, j, {
          desc: `Intercambio listo: S[${j}] = ${arr[j]},  S[${j+1}] = ${arr[j+1]}` });
      } else {
        snap('no-swap', i, j, {
          desc: `S[${j}]=${arr[j]} ≤ S[${j+1}]=${arr[j+1]}  →  no se intercambia` });
      }
    }

    sorted.add(n - 1 - i);
    snap('pass-done', i, null, {
      desc: `✅ Pasada ${i + 1} completa — ${arr[n-1-i]} quedó en posición final ${n-1-i}` });
  }

  // el primer elemento también queda en su lugar
  sorted.add(0);

  steps.push({
    arr: [...arr], type: 'done', n,
    i: null, j: null, aux: null,
    sorted: new Set(Array.from({ length: n }, (_, i) => i)),
    desc: '🎉 ¡Arreglo completamente ordenado!',
  });

  return steps;
}

// ── Cell themes ───────────────────────────────────────────────────────────────
const CELL_THEME = {
  sorted:   { bg: '#052e16', bord: '#22c55e', txt: '#4ade80' },
  'j-ptr':  { bg: '#1a2c00', bord: '#84cc16', txt: '#bef264' },
  'j1-ptr': { bg: '#3b1a00', bord: '#f59e0b', txt: '#fcd34d' },
  swapping: { bg: '#3b0a0a', bord: '#ef4444', txt: '#fca5a5' },
  active:   { bg: '#0a1422', bord: '#1e3a5f', txt: '#475569' },
};

// ── Cell ──────────────────────────────────────────────────────────────────────
function Cell({ value, index, role }) {
  const s = CELL_THEME[role] || CELL_THEME.active;
  const glow = role !== 'active';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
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
      <div style={{ fontSize: 9.5, color: s.bord, fontWeight: 700 }}>{index}</div>
    </div>
  );
}

// ── Pseudocode line ───────────────────────────────────────────────────────────
function PLine({ line, stepType }) {
  if (line.header) return (
    <div style={{
      color: '#86efac', fontWeight: 800, fontSize: 12,
      padding: '3px 0', borderBottom: '1px solid #1e3a5f', marginBottom: 3,
    }}>
      {line.text}
    </div>
  );
  const isActive = line.hl?.includes(stepType);

  // Different accent per zone
  const isSwapLine = ['bs4','bs5','bs6'].includes(line.id);
  const accent   = isSwapLine && isActive ? '#ef4444' : '#22c55e';
  const accentBg = isSwapLine && isActive ? '#2d0808' : '#042213';

  return (
    <div style={{
      padding: '2px 5px',
      background: isActive ? accentBg : 'transparent',
      color: isActive ? (isSwapLine ? '#fca5a5' : '#86efac') : '#1e3a5f',
      borderLeft: isActive ? `3px solid ${accent}` : '3px solid transparent',
      borderRadius: 3,
      fontSize: 11, fontFamily: 'monospace', whiteSpace: 'pre',
      transition: 'all 0.3s',
    }}>
      {line.text}
    </div>
  );
}

// ── Pass progress bar ─────────────────────────────────────────────────────────
function PassTracker({ cur }) {
  if (!cur || cur.i === null) return null;
  const total = cur.n - 1;
  return (
    <div style={{
      background: '#04090f', border: '1px solid #1e3a5f',
      borderRadius: 8, padding: '8px 12px', marginTop: 8,
    }}>
      <div style={{ color: '#86efac', fontWeight: 800, fontSize: 11, marginBottom: 6 }}>
        Pasadas  ({cur.i + 1} / {total})
      </div>
      <div style={{ display: 'flex', gap: 3 }}>
        {Array.from({ length: total }, (_, idx) => (
          <div key={idx} style={{
            flex: 1, height: 8, borderRadius: 3,
            background: idx < cur.i ? '#16a34a' : idx === cur.i ? '#22c55e' : '#0d1f3c',
            border: `1px solid ${idx < cur.i ? '#15803d' : idx === cur.i ? '#4ade80' : '#1e3a5f'}`,
            boxShadow: idx === cur.i ? '0 0 8px #22c55e88' : 'none',
            transition: 'all 0.3s',
          }} />
        ))}
      </div>
      {cur.j !== null && (
        <div style={{ color: '#334155', fontSize: 10, marginTop: 4 }}>
          Comparación actual: j =
          <span style={{ color: '#84cc16', fontWeight: 700 }}> {cur.j}</span>
          {' '}(j+1 = <span style={{ color: '#f59e0b', fontWeight: 700 }}>{cur.j + 1}</span>)
        </div>
      )}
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
export default function BubbleSortVisualizer() {
  const [inp, setInp]     = useState("5, 3, 8, 4, 2, 7, 1, 6");
  const [steps, setSteps] = useState([]);
  const [si, setSi]       = useState(0);
  const [play, setPlay]   = useState(false);
  const [spd, setSpd]     = useState(700);
  const timer = useRef(null);

  function start() {
    const arr = inp.split(/[,\s]+/).map(Number).filter(v => !isNaN(v) && v > 0).slice(0, 10);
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

  function getRole(idx) {
    if (!cur) return 'active';
    const { sorted, j, type } = cur;
    if (sorted.has(idx)) return 'sorted';
    if (type === 'swap' || type === 'swapped') {
      if (idx === j || idx === j + 1) return 'swapping';
    } else if (type === 'compare' || type === 'no-swap') {
      if (idx === j)     return 'j-ptr';
      if (idx === j + 1) return 'j1-ptr';
    }
    return 'active';
  }

  const isSwapping  = cur?.type === 'swap' || cur?.type === 'swapped';
  const isComparing = cur?.type === 'compare' || cur?.type === 'no-swap';
  const isDone      = cur?.type === 'done';

  const phaseLabel = isDone      ? '✅ ORDENADO'
    : isSwapping   ? '🔄 INTERCAMBIANDO'
    : isComparing  ? '🔍 COMPARANDO'
    : '🔁 ITERANDO';

  const phaseColor = isDone      ? '#22c55e'
    : isSwapping   ? '#ef4444'
    : isComparing  ? '#f59e0b'
    : '#60a5fa';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg,#020609 0%,#071a0e 60%,#020609 100%)',
      color: '#f1f5f9',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: '16px 12px',
    }}>

      {/* ── Header ── */}
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <h1 style={{
          fontSize: 22, fontWeight: 900, margin: 0,
          background: 'linear-gradient(90deg,#22c55e,#86efac,#f59e0b)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          BubbleSort — Visualizador Interactivo
        </h1>
        <p style={{ color: '#1e3a5f', fontSize: 11, margin: '3px 0 0' }}>
          Comparación de elementos adyacentes · O(n²)
        </p>
      </div>

      {/* ── Input ── */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        <input
          value={inp} onChange={e => setInp(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && start()}
          style={{
            background: '#0a1628', border: '1.5px solid #1e3a5f', color: '#86efac',
            borderRadius: 8, padding: '7px 12px', fontSize: 13, width: 260, outline: 'none',
          }}
          placeholder="Máx 10 números separados por coma"
        />
        <Btn onClick={() => setInp(Array.from({ length: 8 }, () => Math.floor(Math.random() * 50) + 1).join(', '))}>
          🎲 Aleatorio
        </Btn>
        <Btn onClick={start} bg="#14532d" color="#86efac">▶ Visualizar</Btn>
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

          {/* ── Left: array + pass tracker + legend ── */}
          <div style={{ flex: '1 1 360px', minWidth: 0 }}>
            <div style={{
              background: '#04090f', border: '1px solid #1e3a5f',
              borderRadius: 10, padding: '14px 16px',
            }}>
              {/* Array cells */}
              <div style={{ overflowX: 'auto' }}>
                <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
                  {cur.arr.map((v, i) => (
                    <Cell key={i} value={v} index={i} role={getRole(i)} />
                  ))}
                </div>
              </div>

              {/* j / j+1 pointer labels */}
              {cur.j !== null && (
                <div style={{ display: 'flex', gap: 4, marginTop: 3 }}>
                  {cur.arr.map((_, i) => (
                    <div key={i} style={{
                      width: 38, fontSize: 9, fontWeight: 800, textAlign: 'center',
                      color: i === cur.j ? '#84cc16' : i === cur.j + 1 ? '#f59e0b' : 'transparent',
                      transition: 'all 0.3s',
                    }}>
                      {i === cur.j ? 'j' : i === cur.j + 1 ? 'j+1' : '·'}
                    </div>
                  ))}
                </div>
              )}

              {/* Info bar */}
              <div style={{
                marginTop: 10, padding: '6px 10px',
                background: '#070f1c', borderRadius: 7,
                fontSize: 11, display: 'flex', gap: 14, flexWrap: 'wrap',
              }}>
                {cur.i !== null && (
                  <span style={{ color: '#334155' }}>
                    i = <b style={{ color: '#60a5fa' }}>{cur.i}</b>
                  </span>
                )}
                {cur.j !== null && (
                  <>
                    <span style={{ color: '#334155' }}>
                      j = <b style={{ color: '#84cc16' }}>{cur.j}</b>
                    </span>
                    <span style={{ color: '#334155' }}>
                      S[j] = <b style={{ color: '#bef264' }}>{cur.arr[cur.j]}</b>
                    </span>
                    <span style={{ color: '#334155' }}>
                      S[j+1] = <b style={{ color: '#fcd34d' }}>{cur.arr[cur.j + 1]}</b>
                    </span>
                  </>
                )}
                {cur.aux !== null && (
                  <span style={{ color: '#334155' }}>
                    aux = <b style={{ color: '#fca5a5' }}>{cur.aux}</b>
                  </span>
                )}
              </div>
            </div>

            {/* Pass tracker */}
            <PassTracker cur={cur} />

            {/* Legend */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {[
                ['#22c55e', 'Ordenado (posición final)'],
                ['#84cc16', 'S[j]  (izquierda)'],
                ['#f59e0b', 'S[j+1]  (derecha)'],
                ['#ef4444', 'Intercambiando'],
                ['#1e3a5f', 'Sin procesar'],
              ].map(([c, label]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
                  <span style={{ color: '#334155' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: Variables + Pseudocode (side by side) ── */}
          <div style={{ width: 440, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>

              {/* Variables panel */}
              <div style={{
                width: 148, flexShrink: 0,
                background: '#04090f', border: '1px solid #1e3a5f',
                borderRadius: 8, padding: '8px 10px',
                fontSize: 11, fontFamily: 'monospace',
              }}>
                <div style={{ color: '#86efac', fontWeight: 800, marginBottom: 5 }}>📌 Variables</div>
                {[
                  ['n',    cur.n,    '#94a3b8'],
                  ...(cur.i !== null ? [['i', cur.i, '#60a5fa']] : []),
                  ...(cur.j !== null ? [['j', cur.j, '#84cc16']] : []),
                  ...(cur.j !== null ? [['S[j]',   cur.arr[cur.j],     '#bef264']] : []),
                  ...(cur.j !== null ? [['S[j+1]', cur.arr[cur.j + 1] ?? '—', '#fcd34d']] : []),
                  ...(cur.aux !== null ? [['aux', cur.aux, '#fca5a5']] : []),
                ].map(([name, val, col]) => (
                  <div key={name} style={{ color: '#334155', marginBottom: 3 }}>
                    {name} = <span style={{ color: col, fontWeight: 700 }}>{val}</span>
                  </div>
                ))}
                <div style={{
                  marginTop: 6, borderTop: '1px solid #1e3a5f',
                  paddingTop: 5, color: '#334155',
                }}>
                  Ordenados:
                  <span style={{ color: '#4ade80', fontWeight: 700 }}> {cur.sorted.size}</span>/{cur.n}
                </div>
                <div style={{ color: '#334155', marginTop: 4 }}>
                  Faltan:
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}> {cur.n - cur.sorted.size}</span>
                </div>
              </div>

              {/* Pseudocode */}
              <div style={{
                flex: 1, minWidth: 0,
                background: '#04090f',
                border: `1.5px solid ${isDone ? '#22c55e' : isSwapping ? '#ef4444' : '#22c55e'}`,
                borderRadius: 8, padding: '8px 10px',
                boxShadow: isSwapping ? '0 0 12px #ef444444' : '0 0 10px #22c55e33',
                transition: 'all 0.3s',
              }}>
                {BS_LINES.map(l => <PLine key={l.id} line={l} stepType={cur.type} />)}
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
            background: 'linear-gradient(90deg,#22c55e,#86efac)',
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
          👆 Pulsa <b style={{ color: '#16a34a' }}>Visualizar</b> para comenzar
        </div>
      )}
    </div>
  );
}
