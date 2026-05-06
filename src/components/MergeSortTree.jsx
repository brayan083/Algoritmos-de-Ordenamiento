import { useState, useEffect, useRef } from "react";

// ── Helpers ──────────────────────────────────────────────────────────────────
function mergeSorted(a, b) {
  const out = []; let i = 0, j = 0;
  while (i < a.length && j < b.length)
    out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return [...out, ...a.slice(i), ...b.slice(j)];
}

let _uid = 0, _leaf = 0;

function buildTree(arr, lo, hi, depth) {
  const node = {
    id: _uid++, arr: arr.slice(lo, hi + 1),
    lo, hi, depth, left: null, right: null, sorted: null, x: 0,
  };
  if (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    node.left  = buildTree(arr, lo,    mid, depth + 1);
    node.right = buildTree(arr, mid+1, hi,  depth + 1);
    node.sorted = mergeSorted(node.left.sorted, node.right.sorted);
  } else {
    node.sorted = [...node.arr];
  }
  return node;
}

function assignX(node) {
  if (!node.left) { node.x = _leaf++; return; }
  assignX(node.left); assignX(node.right);
  node.x = (node.left.x + node.right.x) / 2;
}

function flatten(node, acc = {}) {
  acc[node.id] = node;
  if (node.left) { flatten(node.left, acc); flatten(node.right, acc); }
  return acc;
}

function treeDepth(node) {
  if (!node.left) return node.depth;
  return Math.max(treeDepth(node.left), treeDepth(node.right));
}

function genSteps(node, out = []) {
  out.push({ id: node.id, type: node.left ? 'split' : 'leaf' });
  if (node.left) {
    genSteps(node.left, out);
    genSteps(node.right, out);
    out.push({ id: node.id, type: 'merge' });
  }
  return out;
}

// ── Layout constants ─────────────────────────────────────────────────────────
const LW  = 72;   // horizontal space per leaf
const LH  = 120;  // vertical distance between levels
const PX  = 80;   // horizontal padding
const PY  = 36;   // vertical padding
const NH  = 44;   // approximate node height

// ── Color themes ─────────────────────────────────────────────────────────────
const THEME = {
  idle:  { bg: '#0a1628', bord: '#1e3a5f', cell: '#070f1c', txt: '#2d4a6e' },
  split: { bg: '#0d2a52', bord: '#60a5fa', cell: '#0f2d5c', txt: '#93c5fd' },
  leaf:  { bg: '#052218', bord: '#4ade80', cell: '#071e12', txt: '#86efac' },
  merge: { bg: '#2d1305', bord: '#fb923c', cell: '#271004', txt: '#fdba74' },
  done:  { bg: '#061a0e', bord: '#22c55e', cell: '#041409', txt: '#4ade80' },
};

// ── Node box component ───────────────────────────────────────────────────────
function NodeBox({ values, status, isActive }) {
  const s = THEME[status] || THEME.idle;
  return (
    <div style={{
      display: 'flex', gap: 2, padding: '5px 7px',
      background: s.bg,
      border: `2.5px solid ${s.bord}`,
      borderRadius: 9,
      boxShadow: isActive
        ? `0 0 22px ${s.bord}88, 0 0 8px ${s.bord}44`
        : status !== 'idle' ? `0 0 8px ${s.bord}33` : 'none',
      transition: 'all 0.35s ease',
      whiteSpace: 'nowrap',
      transform: isActive ? 'scale(1.08)' : 'scale(1)',
    }}>
      {values.map((v, i) => (
        <div key={i} style={{
          minWidth: 27, height: 28,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700,
          color: s.txt, background: s.cell,
          borderRadius: 4, padding: '0 3px',
          border: `1px solid ${s.bord}40`,
          transition: 'all 0.3s',
        }}>
          {v}
        </div>
      ))}
    </div>
  );
}

// ── Phase badge ──────────────────────────────────────────────────────────────
function PhaseBadge({ type }) {
  const isMerge = type === 'merge';
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 18px', borderRadius: 20, fontSize: 13, fontWeight: 700,
      background: isMerge ? '#2d1305' : '#0d1f3c',
      color: isMerge ? '#fb923c' : '#60a5fa',
      border: `1.5px solid ${isMerge ? '#fb923c' : '#3b82f6'}`,
      boxShadow: `0 0 12px ${isMerge ? '#fb923c' : '#3b82f6'}44`,
      transition: 'all 0.4s',
    }}>
      <span style={{ fontSize: 16 }}>{isMerge ? '↑' : '↓'}</span>
      {isMerge ? 'COMBINANDO (Merge)' : 'DIVIDIENDO (Split)'}
    </div>
  );
}

// ── Legend ───────────────────────────────────────────────────────────────────
function Legend() {
  return (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
      {[
        ['idle',  'Sin visitar'],
        ['split', 'Dividiendo'],
        ['leaf',  'Caso base'],
        ['merge', 'Fusionando'],
        ['done',  'Ordenado'],
      ].map(([k, label]) => (
        <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
          <div style={{ width: 11, height: 11, borderRadius: 3, background: THEME[k].bord }} />
          <span style={{ color: '#475569' }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

// ── Button style helper ──────────────────────────────────────────────────────
function B(bg, col = '#f1f5f9') {
  return {
    background: bg, color: col, border: 'none',
    borderRadius: 8, padding: '8px 16px',
    fontSize: 13, cursor: 'pointer', fontWeight: 600,
    transition: 'opacity 0.2s',
  };
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function MergeSortTree() {
  const [inp, setInp]     = useState("4, 15, 5, 3, 7, 10, 2, 1");
  const [tree, setTree]   = useState(null);
  const [nmap, setNmap]   = useState({});
  const [steps, setSteps] = useState([]);
  const [si, setSi]       = useState(0);
  const [play, setPlay]   = useState(false);
  const [spd, setSpd]     = useState(800);
  const timer = useRef(null);

  function start() {
    const arr = inp.split(/[,\s]+/).map(Number).filter(v => !isNaN(v) && v > 0).slice(0, 8);
    if (arr.length < 2) return;
    _uid = 0; _leaf = 0;
    const t = buildTree(arr, 0, arr.length - 1, 0);
    assignX(t);
    setTree(t);
    setNmap(flatten(t));
    setSteps(genSteps(t));
    setSi(0);
    setPlay(false);
  }

  function randomize() {
    const n = 8;
    setInp(Array.from({ length: n }, () => Math.floor(Math.random() * 50) + 1).join(', '));
  }

  useEffect(() => {
    if (!play) { clearInterval(timer.current); return; }
    timer.current = setInterval(() => {
      setSi(p => {
        if (p >= steps.length - 1) { setPlay(false); return p; }
        return p + 1;
      });
    }, spd);
    return () => clearInterval(timer.current);
  }, [play, spd, steps.length]);

  // ── Compute node states ───────────────────────────────────────────────────
  const cur = steps[si];
  const done = new Set();
  for (let i = 0; i < si; i++) {
    const s = steps[i];
    if (s.type === 'merge' || s.type === 'leaf') done.add(s.id);
  }

  function getStatus(node) {
    if (cur && node.id === cur.id) return cur.type;
    if (done.has(node.id)) return 'done';
    return 'idle';
  }

  function getVals(node) {
    const st = getStatus(node);
    return (st === 'merge' || st === 'done') ? node.sorted : node.arr;
  }

  // ── Layout ────────────────────────────────────────────────────────────────
  const n      = tree?.arr.length ?? 0;
  const depth  = tree ? treeDepth(tree) : 0;
  const cW     = n <= 1 ? 300 : (n - 1) * LW + PX * 2;
  const cH     = depth * LH + NH + PY * 2;
  const cx     = nd => PX + nd.x * LW;
  const cy     = nd => PY + nd.depth * LH;
  const allN   = Object.values(nmap);

  // ── Step description ──────────────────────────────────────────────────────
  function stepDesc() {
    if (!cur || !nmap[cur.id]) return '';
    const nd = nmap[cur.id];
    if (cur.type === 'split')
      return `Dividir [${nd.arr.join(', ')}] → mitad izq [${nd.left.arr.join(', ')}] | mitad der [${nd.right.arr.join(', ')}]`;
    if (cur.type === 'leaf')
      return `Caso base: [${nd.arr[0]}] — un solo elemento, trivialmente ordenado`;
    if (cur.type === 'merge')
      return `Fusionar [${nd.left.sorted.join(', ')}] + [${nd.right.sorted.join(', ')}] → [${nd.sorted.join(', ')}]`;
    return '';
  }

  // ── Progress ──────────────────────────────────────────────────────────────
  const pct = steps.length > 1 ? Math.round((si / (steps.length - 1)) * 100) : 0;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #04090f 0%, #0a1628 50%, #04090f 100%)',
      color: '#f1f5f9',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: '22px 14px',
    }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <h1 style={{
          fontSize: 25, fontWeight: 900, margin: 0,
          background: 'linear-gradient(90deg, #38bdf8, #818cf8, #fb923c)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          MergeSort — Árbol de Recursión
        </h1>
        <p style={{ color: '#334155', fontSize: 12, margin: '5px 0 0' }}>
          Divide y vencerás · O(n log n)
        </p>
      </div>

      {/* Input controls */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        <input
          value={inp}
          onChange={e => setInp(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && start()}
          style={{
            background: '#0d1f3c', border: '1.5px solid #1e3a5f', color: '#93c5fd',
            borderRadius: 8, padding: '7px 14px', fontSize: 13, width: 260,
            outline: 'none',
          }}
          placeholder="Máx 8 números separados por coma"
        />
        <button onClick={randomize} style={B('#0d1f3c', '#60a5fa')}>🎲 Aleatorio</button>
        <button onClick={start} style={B('#1d4ed8', '#fff')}>▶ Visualizar</button>
      </div>

      {/* Phase badge */}
      {tree && cur && (
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <PhaseBadge type={cur.type} />
        </div>
      )}

      {/* Tree canvas */}
      {tree && (
        <div style={{ overflowX: 'auto', display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
          <div style={{ position: 'relative', width: cW, height: cH, minWidth: cW }}>

            {/* SVG Lines */}
            <svg style={{ position: 'absolute', top: 0, left: 0, width: cW, height: cH, pointerEvents: 'none' }}>
              <defs>
                <marker id="arr-down" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                  <polygon points="0 0, 6 3, 0 6" fill="#60a5fa" />
                </marker>
                <marker id="arr-up" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                  <polygon points="0 0, 6 3, 0 6" fill="#fb923c" />
                </marker>
              </defs>
              {allN.filter(nd => nd.left).map(nd => {
                const stL = getStatus(nd.left);
                const stR = getStatus(nd.right);

                function lineProps(childSt) {
                  const active = childSt !== 'idle';
                  const merging = childSt === 'merge' || childSt === 'done';
                  return {
                    stroke:    merging ? '#fb923c' : active ? '#60a5fa' : '#1e3a5f',
                    sw:        active ? 2.2 : 1.5,
                    dash:      active ? 'none' : '5,4',
                    marker:    merging ? 'url(#arr-up)' : active ? 'url(#arr-down)' : '',
                  };
                }

                const pL = lineProps(stL);
                const pR = lineProps(stR);

                // Draw from parent center-bottom to child center-top
                const x0 = cx(nd);
                const y0 = cy(nd) + NH;
                const xL = cx(nd.left);
                const yL = cy(nd.left);
                const xR = cx(nd.right);
                const yR = cy(nd.right);

                return (
                  <g key={nd.id}>
                    <line
                      x1={x0} y1={y0} x2={xL} y2={yL}
                      stroke={pL.stroke} strokeWidth={pL.sw}
                      strokeDasharray={pL.dash}
                      markerEnd={pL.marker}
                      style={{ transition: 'all 0.35s' }}
                    />
                    <line
                      x1={x0} y1={y0} x2={xR} y2={yR}
                      stroke={pR.stroke} strokeWidth={pR.sw}
                      strokeDasharray={pR.dash}
                      markerEnd={pR.marker}
                      style={{ transition: 'all 0.35s' }}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Nodes */}
            {allN.map(nd => {
              const st = getStatus(nd);
              const isActive = cur && nd.id === cur.id;
              return (
                <div
                  key={nd.id}
                  style={{
                    position: 'absolute',
                    left: cx(nd),
                    top:  cy(nd),
                    transform: 'translateX(-50%)',
                    zIndex: isActive ? 10 : 1,
                  }}
                >
                  <NodeBox values={getVals(nd)} status={st} isActive={isActive} />
                </div>
              );
            })}

            {/* Level labels */}
            {tree && Array.from({ length: depth + 1 }, (_, d) => (
              <div key={d} style={{
                position: 'absolute',
                left: 0, top: PY + d * LH + 12,
                fontSize: 10, color: '#1e3a5f', fontWeight: 600,
                writingMode: 'vertical-rl',
              }}>
                L{d}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step description */}
      {tree && (
        <div style={{
          margin: '0 auto 12px', maxWidth: 700,
          background: '#0a1628', border: '1px solid #1e3a5f',
          borderRadius: 10, padding: '10px 18px',
          fontSize: 13, color: '#cbd5e1', textAlign: 'center', minHeight: 40,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ color: '#1e3a5f', fontSize: 11, marginRight: 6 }}>
            Paso {si + 1}/{steps.length} ·
          </span>
          {stepDesc()}
        </div>
      )}

      {/* Progress bar */}
      {tree && (
        <div style={{ maxWidth: 700, margin: '0 auto 12px', height: 4, background: '#0d1f3c', borderRadius: 2 }}>
          <div style={{
            width: `${pct}%`, height: '100%',
            background: 'linear-gradient(90deg, #3b82f6, #818cf8)',
            borderRadius: 2, transition: 'width 0.3s',
          }} />
        </div>
      )}

      {/* Navigation controls */}
      {tree && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
          <button onClick={() => { setPlay(false); setSi(0); }} style={B('#0d1f3c')}>⏮</button>
          <button onClick={() => { setPlay(false); setSi(p => Math.max(0, p - 1)); }} style={B('#0d1f3c')}>◀ Anterior</button>
          <button
            onClick={() => setPlay(p => !p)}
            style={B(play ? '#7f1d1d' : '#14532d', play ? '#fca5a5' : '#86efac')}
          >
            {play ? '⏸ Pausar' : '▶ Reproducir'}
          </button>
          <button onClick={() => { setPlay(false); setSi(p => Math.min(steps.length - 1, p + 1)); }} style={B('#0d1f3c')}>Siguiente ▶</button>
          <button onClick={() => { setPlay(false); setSi(steps.length - 1); }} style={B('#0d1f3c')}>⏭</button>
        </div>
      )}

      {/* Speed control */}
      {tree && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 11, color: '#334155' }}>Lento</span>
          <input
            type="range" min={150} max={1400} step={50}
            value={1550 - spd}
            onChange={e => setSpd(1550 - Number(e.target.value))}
            style={{ width: 120 }}
          />
          <span style={{ fontSize: 11, color: '#334155' }}>Rápido</span>
        </div>
      )}

      {/* Legend */}
      {tree && <Legend />}

      {!tree && (
        <div style={{ textAlign: 'center', color: '#1e3a5f', marginTop: 60, fontSize: 16 }}>
          👆 Pulsa <b style={{ color: '#2563eb' }}>Visualizar</b> para ver el árbol
        </div>
      )}
    </div>
  );
}
