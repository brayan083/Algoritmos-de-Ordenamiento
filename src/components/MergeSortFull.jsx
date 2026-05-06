import { useState, useEffect, useRef } from "react";

// ── Algorithm helpers ─────────────────────────────────────────────────────────
function mergeSorted(a, b) {
  const out = []; let i = 0, j = 0;
  while (i < a.length && j < b.length)
    out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return [...out, ...a.slice(i), ...b.slice(j)];
}

let _uid = 0, _leaf = 0;

function buildTree(arr, lo, hi, depth) {
  const node = { id: _uid++, arr: arr.slice(lo, hi+1), lo, hi, depth, left: null, right: null, sorted: null, x: 0 };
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
  if (node.left) { genSteps(node.left, out); genSteps(node.right, out); out.push({ id: node.id, type: 'merge' }); }
  return out;
}

// ── Pseudocode definitions ────────────────────────────────────────────────────
const MS_LINES = [
  { id: 'ms_h', text: 'MergeSort(S, inicio, fin)', header: true },
  { id: 'ms1',  text: 'si inicio < fin',              indent: 0, hl: ['split', 'leaf'] },
  { id: 'ms2',  text: '  medio ← (fin + inicio) / 2', indent: 1, hl: ['split'] },
  { id: 'ms3',  text: '  MergeSort(S, inicio, medio)', indent: 1, hl: ['split'] },
  { id: 'ms4',  text: '  MergeSort(S, medio+1, fin)',  indent: 1, hl: ['split'] },
  { id: 'ms5',  text: '  Merge(S, inicio, fin)',       indent: 1, hl: ['merge'] },
  { id: 'ms6',  text: 'fin si',                        indent: 0, hl: ['leaf'] },
];

const MG_LINES = [
  { id: 'mg_h',  text: 'Merge(S, inicio, fin)', header: true },
  { id: 'mg1',   text: 'R ← inicializarVector(fin−inicio+1)', indent: 0, hl: ['merge'] },
  { id: 'mg2',   text: 'medio ← (inicio + fin) / 2',          indent: 0, hl: ['merge'] },
  { id: 'mg3',   text: 'i ← inicio',                          indent: 0, hl: ['merge'] },
  { id: 'mg4',   text: 'j ← medio + 1',                       indent: 0, hl: ['merge'] },
  { id: 'mg5',   text: 'para k = 0 hasta fin − inicio',        indent: 0, hl: ['merge'] },
  { id: 'mg6',   text: '  si (j > fin O S[i] ≤ S[j])',        indent: 1, hl: ['merge'] },
  { id: 'mg7',   text: '    S[k] ← S[i]',                     indent: 2, hl: ['merge'] },
  { id: 'mg8',   text: '    i ← i + 1',                       indent: 2, hl: ['merge'] },
  { id: 'mg9',   text: '  sino',                               indent: 1, hl: ['merge'] },
  { id: 'mg10',  text: '    S[k] ← S[j]',                     indent: 2, hl: ['merge'] },
  { id: 'mg11',  text: '    j ← j + 1',                       indent: 2, hl: ['merge'] },
  { id: 'mg12',  text: '  fin si',                             indent: 1, hl: [] },
  { id: 'mg13',  text: 'fin para',                             indent: 0, hl: [] },
  { id: 'mg14',  text: 'para k = 0 hasta fin − inicio',        indent: 0, hl: ['merge'] },
  { id: 'mg15',  text: '  S[inicio + k] ← R[k]',              indent: 1, hl: ['merge'] },
  { id: 'mg16',  text: 'fin para',                             indent: 0, hl: [] },
];

// ── Pseudocode panel ──────────────────────────────────────────────────────────
function PseudoLine({ line, stepType, node }) {
  if (line.header) {
    return (
      <div style={{
        color: '#7dd3fc', fontWeight: 800, fontSize: 12,
        padding: '4px 0 2px', borderBottom: '1px solid #1e3a5f', marginBottom: 2,
      }}>
        {line.text}
      </div>
    );
  }

  const isActive = line.hl?.includes(stepType);
  const isMerge  = stepType === 'merge';
  const isLeaf   = stepType === 'leaf' && line.id === 'ms1';

  const activeBg   = isMerge ? '#2a1100' : '#0d2240';
  const activeClr  = isMerge ? '#fdba74' : '#93c5fd';
  const activeBord = isMerge ? '#fb923c' : '#60a5fa';

  // Extra inline annotation for specific lines
  let annotation = null;
  const medio = node ? Math.floor((node.lo + node.hi) / 2) : '-';
  if (isActive && node) {
    if (line.id === 'ms1' && stepType === 'split')
      annotation = `(${node.lo} < ${node.hi}) ✓`;
    if (line.id === 'ms1' && stepType === 'leaf')
      annotation = `(${node.lo} < ${node.hi}) ✗ caso base`;
    if (line.id === 'ms2')
      annotation = `= ${medio}`;
    if (line.id === 'ms3')
      annotation = `[${node.lo}..${medio}]`;
    if (line.id === 'ms4')
      annotation = `[${medio+1}..${node.hi}]`;
    if (line.id === 'ms5')
      annotation = `[${node.lo}..${node.hi}]`;
    if (line.id === 'mg1')
      annotation = `tamaño ${node.hi - node.lo + 1}`;
    if (line.id === 'mg2')
      annotation = `= ${medio}`;
    if (line.id === 'mg3')
      annotation = `= ${node.lo}`;
    if (line.id === 'mg4')
      annotation = `= ${medio + 1}`;
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'baseline', gap: 6,
      padding: '2px 5px',
      background:   isActive ? activeBg   : 'transparent',
      color:        isActive ? activeClr  : '#2d4a6e',
      borderLeft:   isActive ? `3px solid ${activeBord}` : '3px solid transparent',
      borderRadius: 3,
      transition:   'all 0.3s ease',
    }}>
      <span style={{ fontFamily: 'monospace', fontSize: 11.5, whiteSpace: 'pre', flex: 1 }}>
        {line.text}
      </span>
      {annotation && (
        <span style={{ fontSize: 9.5, color: isMerge ? '#fb923c' : '#4ade80', whiteSpace: 'nowrap', opacity: 0.9 }}>
          ← {annotation}
        </span>
      )}
    </div>
  );
}

function PseudoCode({ stepType, node }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* MergeSort block */}
      <div style={{
        background: '#070f1c', border: `1.5px solid ${['split','leaf'].includes(stepType) ? '#3b82f6' : '#1e3a5f'}`,
        borderRadius: 8, padding: '8px 10px',
        boxShadow: ['split','leaf'].includes(stepType) ? '0 0 12px #3b82f644' : 'none',
        transition: 'all 0.3s',
      }}>
        {MS_LINES.map(l => <PseudoLine key={l.id} line={l} stepType={stepType} node={node} />)}
      </div>

      {/* Merge block */}
      <div style={{
        background: '#070f1c', border: `1.5px solid ${stepType === 'merge' ? '#fb923c' : '#1e3a5f'}`,
        borderRadius: 8, padding: '8px 10px',
        boxShadow: stepType === 'merge' ? '0 0 12px #fb923c44' : 'none',
        transition: 'all 0.3s',
      }}>
        {MG_LINES.map(l => <PseudoLine key={l.id} line={l} stepType={stepType} node={node} />)}
      </div>

      {/* Variables box */}
      {node && (
        <div style={{
          background: '#070f1c', border: '1px solid #1e3a5f',
          borderRadius: 8, padding: '8px 10px', fontSize: 11, fontFamily: 'monospace',
        }}>
          <div style={{ color: '#60a5fa', fontWeight: 700, marginBottom: 5 }}>📌 Variables</div>
          {[
            ['inicio', node.lo],
            ['fin', node.hi],
            ...(stepType !== 'leaf' ? [['medio', Math.floor((node.lo + node.hi) / 2)]] : []),
          ].map(([k, v]) => (
            <div key={k} style={{ color: '#475569' }}>
              {k} = <span style={{ color: '#4ade80', fontWeight: 700 }}>{v}</span>
            </div>
          ))}
          <div style={{ color: '#475569', marginTop: 4 }}>
            S[{node.lo}..{node.hi}] ={' '}
            <span style={{ color: '#fde68a' }}>
              [{(stepType === 'merge' || stepType === 'done' ? node.sorted : node.arr).join(', ')}]
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tree node box ─────────────────────────────────────────────────────────────
const THEME = {
  idle:  { bg: '#040a12', bord: '#1e3a5f', cell: '#030711', txt: '#1e3a5f' },
  split: { bg: '#0d2240', bord: '#60a5fa', cell: '#0f2d5c', txt: '#93c5fd' },
  leaf:  { bg: '#042016', bord: '#4ade80', cell: '#031a0f', txt: '#6ee7a0' },
  merge: { bg: '#2a1100', bord: '#fb923c', cell: '#200e00', txt: '#fdba74' },
  done:  { bg: '#041a0a', bord: '#22c55e', cell: '#031208', txt: '#4ade80' },
};

function NodeBox({ values, status, isActive, lo = 0, medio = null }) {
  const s = THEME[status] || THEME.idle;
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 2,
      padding: '5px 7px',
      background: s.bg, border: `2.5px solid ${s.bord}`, borderRadius: 9,
      boxShadow: isActive ? `0 0 24px ${s.bord}99, 0 0 8px ${s.bord}44` : status !== 'idle' ? `0 0 6px ${s.bord}33` : 'none',
      transition: 'all 0.35s ease',
      transform: isActive ? 'scale(1.1)' : 'scale(1)',
      whiteSpace: 'nowrap',
    }}>
      {/* Values row */}
      <div style={{ display: 'flex', gap: 2 }}>
        {values.map((v, i) => {
          const absIdx = lo + i;
          const isMedio = medio !== null && absIdx === medio;
          return (
            <div key={i} style={{
              minWidth: 26, height: 27,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: s.txt, background: s.cell,
              borderRadius: 4, padding: '0 3px',
              border: isMedio ? `1.5px solid #fde68a` : `1px solid ${s.bord}44`,
              outline: isMedio ? '1px solid #fde68a44' : 'none',
              transition: 'all 0.3s',
            }}>
              {v}
            </div>
          );
        })}
      </div>
      {/* Index row */}
      <div style={{ display: 'flex', gap: 2 }}>
        {values.map((_, i) => {
          const absIdx = lo + i;
          const isIni  = absIdx === lo;
          const isFin  = absIdx === lo + values.length - 1;
          const isMed  = medio !== null && absIdx === medio;
          const labelColor = isMed ? '#fde68a' : isIni || isFin ? '#60a5fa' : '#1e3a5f';
          return (
            <div key={i} style={{
              minWidth: 26, height: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9, fontWeight: 700,
              color: labelColor,
              transition: 'color 0.3s',
            }}>
              {absIdx}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Layout constants ──────────────────────────────────────────────────────────
const LW = 68, LH = 118, PX = 70, PY = 28, NH = 58;

// ── Button helper ─────────────────────────────────────────────────────────────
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

// ── Legend ────────────────────────────────────────────────────────────────────
function Legend() {
  return (
    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
      {[
        ['idle', 'Sin visitar'], ['split', 'Dividiendo'],
        ['leaf', 'Caso base'], ['merge', 'Fusionando'], ['done', 'Ordenado'],
      ].map(([k, l]) => (
        <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10.5 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: THEME[k].bord }} />
          <span style={{ color: '#334155' }}>{l}</span>
        </div>
      ))}
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function MergeSortFull() {
  const [inp, setInp]     = useState("4, 15, 5, 3, 7, 10, 2, 1");
  const [tree, setTree]   = useState(null);
  const [nmap, setNmap]   = useState({});
  const [steps, setSteps] = useState([]);
  const [si, setSi]       = useState(0);
  const [play, setPlay]   = useState(false);
  const [spd, setSpd]     = useState(900);
  const timer = useRef(null);

  function start() {
    const arr = inp.split(/[,\s]+/).map(Number).filter(v => !isNaN(v) && v > 0).slice(0, 8);
    if (arr.length < 2) return;
    _uid = 0; _leaf = 0;
    const t = buildTree(arr, 0, arr.length - 1, 0);
    assignX(t);
    setTree(t); setNmap(flatten(t)); setSteps(genSteps(t)); setSi(0); setPlay(false);
  }

  useEffect(() => {
    if (!play) { clearInterval(timer.current); return; }
    timer.current = setInterval(() => {
      setSi(p => { if (p >= steps.length - 1) { setPlay(false); return p; } return p + 1; });
    }, spd);
    return () => clearInterval(timer.current);
  }, [play, spd, steps.length]);

  // ── State computation ───────────────────────────────────────────────────────
  const cur  = steps[si];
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

  // ── Tree layout ─────────────────────────────────────────────────────────────
  const n     = tree?.arr.length ?? 0;
  const depth = tree ? treeDepth(tree) : 0;
  const cW    = n <= 1 ? 300 : (n - 1) * LW + PX * 2;
  const cH    = depth * LH + NH + PY * 2;
  const cx    = nd => PX + nd.x * LW;
  const cy    = nd => PY + nd.depth * LH;
  const allN  = Object.values(nmap);

  // ── Step description ────────────────────────────────────────────────────────
  function stepDesc() {
    if (!cur || !nmap[cur.id]) return '';
    const nd = nmap[cur.id];
    const medio = Math.floor((nd.lo + nd.hi) / 2);
    if (cur.type === 'split')
      return `📂 Dividir [${nd.arr.join(', ')}] → [${nd.left.arr.join(', ')}]  |  [${nd.right.arr.join(', ')}]`;
    if (cur.type === 'leaf')
      return `📌 Caso base: [${nd.arr[0]}] — un elemento, ya ordenado`;
    if (cur.type === 'merge')
      return `🔀 Fusionar [${nd.left.sorted.join(', ')}] + [${nd.right.sorted.join(', ')}] → [${nd.sorted.join(', ')}]`;
    return '';
  }

  const pct = steps.length > 1 ? Math.round((si / (steps.length - 1)) * 100) : 0;
  const curNode = cur ? nmap[cur.id] : null;
  const isMerging = cur?.type === 'merge';
  const phaseLabel = cur ? (isMerging ? '↑ COMBINANDO' : '↓ DIVIDIENDO') : '';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #020609 0%, #081422 60%, #020609 100%)',
      color: '#f1f5f9',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: '18px 12px',
    }}>

      {/* ── Header ── */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <h1 style={{
          fontSize: 22, fontWeight: 900, margin: 0,
          background: 'linear-gradient(90deg, #38bdf8, #818cf8, #fb923c)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          MergeSort — Árbol + Pseudocódigo
        </h1>
        <p style={{ color: '#1e3a5f', fontSize: 11, margin: '4px 0 0' }}>
          Visualización sincronizada paso a paso
        </p>
      </div>

      {/* ── Input ── */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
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
        <Btn onClick={start} bg="#1d4ed8" color="#fff">▶ Visualizar</Btn>
      </div>

      {/* ── Phase badge ── */}
      {tree && cur && (
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '4px 18px', borderRadius: 20, fontSize: 12, fontWeight: 800,
            background: isMerging ? '#2a1100' : '#0d2240',
            color: isMerging ? '#fb923c' : '#60a5fa',
            border: `1.5px solid ${isMerging ? '#fb923c' : '#3b82f6'}`,
            boxShadow: `0 0 12px ${isMerging ? '#fb923c' : '#3b82f6'}44`,
            transition: 'all 0.4s',
          }}>
            {phaseLabel}
          </span>
        </div>
      )}

      {/* ── Main 2-column layout ── */}
      {tree && (
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>

          {/* Left: Tree */}
          <div style={{ flex: '1 1 400px', minWidth: 0 }}>
            <div style={{
              overflowX: 'auto',
              background: '#04090f',
              border: '1px solid #1e3a5f',
              borderRadius: 10,
              padding: '8px',
            }}>
              <div style={{ position: 'relative', width: cW, height: cH, minWidth: cW }}>

                {/* SVG lines */}
                <svg style={{ position: 'absolute', top: 0, left: 0, width: cW, height: cH, pointerEvents: 'none' }}>
                  <defs>
                    <marker id="a-down" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto">
                      <polygon points="0 0,7 3.5,0 7" fill="#60a5fa88" />
                    </marker>
                    <marker id="a-up" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto">
                      <polygon points="0 0,7 3.5,0 7" fill="#fb923c88" />
                    </marker>
                  </defs>
                  {allN.filter(nd => nd.left).map(nd => {
                    function lp(child) {
                      const st = getStatus(child);
                      const active  = st !== 'idle';
                      const merging = st === 'merge' || st === 'done';
                      return {
                        stroke: merging ? '#fb923c' : active ? '#60a5fa' : '#0d1f3c',
                        sw:     active ? 2.5 : 1.5,
                        dash:   active ? '0' : '5,4',
                        marker: merging ? 'url(#a-up)' : active ? 'url(#a-down)' : '',
                      };
                    }
                    const pL = lp(nd.left), pR = lp(nd.right);
                    const x0 = cx(nd), y0 = cy(nd) + NH;
                    return (
                      <g key={nd.id}>
                        <line x1={x0} y1={y0} x2={cx(nd.left)}  y2={cy(nd.left)}
                          stroke={pL.stroke} strokeWidth={pL.sw} strokeDasharray={pL.dash}
                          markerEnd={pL.marker} style={{ transition: 'all 0.35s' }} />
                        <line x1={x0} y1={y0} x2={cx(nd.right)} y2={cy(nd.right)}
                          stroke={pR.stroke} strokeWidth={pR.sw} strokeDasharray={pR.dash}
                          markerEnd={pR.marker} style={{ transition: 'all 0.35s' }} />
                      </g>
                    );
                  })}
                </svg>

                {/* Nodes */}
                {allN.map(nd => {
                  const st = getStatus(nd);
                  const isActive = cur && nd.id === cur.id;
                  const medio = nd.left ? Math.floor((nd.lo + nd.hi) / 2) : null;
                  return (
                    <div key={nd.id} style={{
                      position: 'absolute', left: cx(nd), top: cy(nd),
                      transform: 'translateX(-50%)', zIndex: isActive ? 10 : 1,
                    }}>
                      <NodeBox
                        values={getVals(nd)}
                        status={st}
                        isActive={isActive}
                        lo={nd.lo}
                        medio={isActive && cur?.type === 'split' ? medio : null}
                      />
                    </div>
                  );
                })}

                {/* Level labels */}
                {Array.from({ length: depth + 1 }, (_, d) => (
                  <div key={d} style={{
                    position: 'absolute', left: 4, top: PY + d * LH + 14,
                    fontSize: 9, color: '#1e3a5f', fontWeight: 700,
                  }}>L{d}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Pseudocode */}
          <div style={{ width: 290, flexShrink: 0 }}>
            <PseudoCode stepType={cur?.type ?? 'idle'} node={curNode} />
          </div>
        </div>
      )}

      {/* ── Step description ── */}
      {tree && (
        <div style={{
          margin: '12px auto 8px', maxWidth: 900,
          background: '#04090f', border: '1px solid #1e3a5f',
          borderRadius: 10, padding: '9px 16px',
          fontSize: 13, color: '#cbd5e1', textAlign: 'center', minHeight: 38,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <span style={{ color: '#1e3a5f', fontSize: 11 }}>Paso {si + 1}/{steps.length} ·</span>
          {stepDesc()}
        </div>
      )}

      {/* ── Progress bar ── */}
      {tree && (
        <div style={{ maxWidth: 900, margin: '0 auto 10px', height: 3, background: '#0d1f3c', borderRadius: 2 }}>
          <div style={{
            width: `${pct}%`, height: '100%',
            background: 'linear-gradient(90deg, #3b82f6, #818cf8)',
            borderRadius: 2, transition: 'width 0.35s',
          }} />
        </div>
      )}

      {/* ── Controls ── */}
      {tree && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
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
            <input type="range" min={150} max={1400} step={50} value={1550 - spd}
              onChange={e => setSpd(1550 - Number(e.target.value))} style={{ width: 90 }} />
            <span style={{ fontSize: 10, color: '#1e3a5f' }}>Rápido</span>
          </div>
        </div>
      )}

      {/* ── Legend ── */}
      {tree && <Legend />}

      {!tree && (
        <div style={{ textAlign: 'center', color: '#1e3a5f', marginTop: 60, fontSize: 15 }}>
          👆 Pulsa <b style={{ color: '#2563eb' }}>Visualizar</b> para comenzar
        </div>
      )}
    </div>
  );
}
