import { useState, useEffect, useRef } from "react";

// ── Graph ─────────────────────────────────────────────────────────────────────
// Directed graph from the slide example
const NODES = [
  { id: 0, label: '1', x: 290, y: 55  },
  { id: 1, label: '2', x: 100, y: 200 },
  { id: 2, label: '3', x: 290, y: 210 },
  { id: 3, label: '4', x: 480, y: 200 },
  { id: 4, label: '5', x: 100, y: 345 },
  { id: 5, label: '6', x: 290, y: 345 },
];

// curve: null = straight line, {cx,cy} = quadratic bezier control point
const EDGES = [
  { u: 0, v: 1, w: 6,  curve: { cx: 30,  cy: 120 } },  // 1→2: arc left
  { u: 0, v: 2, w: 2,  curve: null },                   // 1→3: straight
  { u: 0, v: 3, w: 15, curve: null },                   // 1→4: straight
  { u: 0, v: 5, w: 3,  curve: { cx: 545, cy: 210 } },  // 1→6: big arc right
  { u: 1, v: 2, w: 3,  curve: null },                   // 2→3: straight
  { u: 1, v: 4, w: 2,  curve: null },                   // 2→5: straight
  { u: 2, v: 3, w: 6,  curve: null },                   // 3→4: straight
  { u: 4, v: 3, w: 3,  curve: null },                   // 5→4: diagonal
  { u: 4, v: 5, w: 1,  curve: null },                   // 5→6: straight
  { u: 5, v: 3, w: 1,  curve: null },                   // 6→4: straight
];

const R = 20; // node radius

function buildAdj() {
  const adj = NODES.map(() => []);
  for (const e of EDGES) adj[e.u].push({ v: e.v, w: e.w });
  return adj;
}

// ── Pseudocode ────────────────────────────────────────────────────────────────
const INIT_LINES = [
  { id: 'i_h',  text: 'algoritmo Dijkstra (G : GrafoTDA, v : int)',   header: true },
  { id: 'i1',   text: '  Visitados = {v}',                             hl: ['init'] },
  { id: 'i2',   text: '  Dijkstra.InicializarGrafo()',                 hl: ['init'] },
  { id: 'i3',   text: '  foreach w ∈ G.vertices {',                    hl: ['init'] },
  { id: 'i4',   text: '    Dijkstra.AgregarVertice(w)',                hl: ['init'] },
  { id: 'i5',   text: '  }',                                            hl: ['init'] },
  { id: 'i6',   text: '  foreach w ∈ G.Vecindario(v) {',              hl: ['init-neighbors'] },
  { id: 'i7',   text: '    Dijkstra.AgregarArista(v,w,G.Peso(v,w))',  hl: ['init-neighbors'] },
  { id: 'i8',   text: '  }',                                            hl: ['init-neighbors'] },
  { id: 'i9',   text: '  Candidatos.InicializarConjunto()',            hl: ['init'] },
  { id: 'i10',  text: '  Candidatos = G.vertices \\ Visitados',        hl: ['init'] },
];

const LOOP_LINES = [
  { id: 'l_h',  text: '  while !Candidatos.ConjuntoVacio() {',                    header: true },
  { id: 'l1',   text: '    int min = ∞',                                           hl: ['while-check','find-min-scan'] },
  { id: 'l2',   text: '    foreach u ∈ Candidatos {',                              hl: ['find-min-scan'] },
  { id: 'l3',   text: '      if (Dijkstra.ExisteArista(v,u) &&',                   hl: ['find-min-scan'] },
  { id: 'l4',   text: '          Dijkstra.peso(v,u) < min) {',                     hl: ['find-min-scan'] },
  { id: 'l5',   text: '        min = Dijkstra.Peso(v,u)',                          hl: ['find-min-done'] },
  { id: 'l6',   text: '        w = u',                                             hl: ['find-min-done'] },
  { id: 'l7',   text: '      }',                                                    hl: [] },
  { id: 'l8',   text: '    }',                                                      hl: [] },
  { id: 'l9',   text: '    Visitados.AgregarVertice(w)',                            hl: ['add-visited'] },
  { id: 'l10',  text: '    Candidatos.Sacar(w)',                                    hl: ['remove-candidate'] },
  { id: 'l11',  text: '    auxCandidatos = Copiar(Candidatos)',                    hl: ['remove-candidate'] },
  { id: 'l12',  text: '    while !auxCandidatos.ConjuntoVacio {',                  hl: ['relax-edge-check','relax-exists-check','relax-improve','relax-update','relax-new-edge'] },
  { id: 'l13',  text: '      p = auxCandidatos.Elegir()',                          hl: ['relax-edge-check'] },
  { id: 'l14',  text: '      auxCandidatos.Sacar(p)',                              hl: ['relax-edge-check'] },
  { id: 'l15',  text: '      if (G.ExisteArista(w, p)) {',                         hl: ['relax-edge-check'] },
  { id: 'l16',  text: '        if (Dijkstra.ExisteArista(v, p)) {',               hl: ['relax-exists-check'] },
  { id: 'l17',  text: '          if (D.Peso(v,w)+G.Peso(w,p) < D.Peso(v,p)) {',  hl: ['relax-improve'] },
  { id: 'l18',  text: '            Dijkstra.AgregarArista(v,p,...)',               hl: ['relax-update'] },
  { id: 'l19',  text: '          }',                                                hl: [] },
  { id: 'l20',  text: '        } else {',                                           hl: ['relax-new-edge'] },
  { id: 'l21',  text: '          Dijkstra.AgregarArista(v,p,...)',                 hl: ['relax-new-edge'] },
  { id: 'l22',  text: '        }',                                                  hl: [] },
  { id: 'l23',  text: '      }',                                                    hl: [] },
  { id: 'l24',  text: '    }',                                                      hl: [] },
  { id: 'l25',  text: '  }',                                                        hl: [] },
  { id: 'l26',  text: '  return Dijkstra',                                          hl: ['done'] },
];

// ── Step generator ────────────────────────────────────────────────────────────
function generateSteps(source) {
  const adj = buildAdj();
  const n = NODES.length;
  const INF = Infinity;

  const dist = Array(n).fill(INF);
  const prev = Array(n).fill(null);
  dist[source] = 0;

  const visited = new Set([source]);
  const candidates = new Set(NODES.map(nd => nd.id).filter(i => i !== source));
  const steps = [];

  let auxCandidatos = new Set();

  function snap(type, extra = {}) {
    steps.push({
      type,
      dist: [...dist],
      prev: [...prev],
      visited: new Set(visited),
      candidates: new Set(candidates),
      auxCandidatos: new Set(auxCandidatos),
      currentW: extra.currentW ?? null,
      currentP: extra.currentP ?? null,
      relaxEdge: extra.relaxEdge ?? null,
      currentMin: extra.currentMin ?? null,
      newDist: extra.newDist ?? null,
      desc: extra.desc ?? '',
    });
  }

  // Initialization
  snap('init', {
    desc: `Visitados = {${NODES[source].label}},  Candidatos = todos los demás,  Dijkstra.InicializarGrafo()`,
  });

  for (const { v, w } of adj[source]) {
    dist[v] = w;
    prev[v] = source;
  }
  snap('init-neighbors', {
    desc: `Agregar aristas del vecindario de ${NODES[source].label}: ${adj[source].map(e => `${NODES[source].label}→${NODES[e.v].label}=${e.w}`).join(', ')}`,
  });

  // Main loop
  while (candidates.size > 0) {
    snap('while-check', {
      desc: `Candidatos no vacío (${[...candidates].map(i => NODES[i].label).join(', ')}) → continuar`,
    });

    snap('find-min-scan', {
      currentMin: INF,
      desc: `Buscar u ∈ Candidatos con Dijkstra.ExisteArista(v,u) y menor peso — escanear: ${[...candidates].map(i => NODES[i].label).join(', ')}`,
    });

    let minDist = INF, w = -1;
    for (const u of candidates) {
      if (dist[u] < minDist) { minDist = dist[u]; w = u; }
    }
    if (w === -1) break;

    snap('find-min-done', {
      currentW: w,
      currentMin: dist[w],
      desc: `Mínimo → w = ${NODES[w].label}  (Dijkstra.Peso(v, ${NODES[w].label}) = ${dist[w]})`,
    });

    visited.add(w);
    snap('add-visited', {
      currentW: w, currentMin: dist[w],
      desc: `Visitados.AgregarVertice(${NODES[w].label})  →  {${[...visited].map(i => NODES[i].label).join(', ')}}`,
    });

    candidates.delete(w);
    auxCandidatos = new Set(candidates);
    snap('remove-candidate', {
      currentW: w,
      desc: `Candidatos.Sacar(${NODES[w].label})  →  auxCandidatos = Copiar(Candidatos) = {${[...auxCandidatos].map(i => NODES[i].label).join(', ')}}`,
    });

    // Relax through w
    for (const p of [...auxCandidatos]) {
      auxCandidatos.delete(p);
      const edge = adj[w].find(e => e.v === p);

      snap('relax-edge-check', {
        currentW: w, currentP: p,
        relaxEdge: { u: w, v: p },
        desc: `G.ExisteArista(${NODES[w].label}, ${NODES[p].label}) = ${edge ? 'SÍ ✓' : 'NO ✗'}`,
      });

      if (!edge) continue;

      const edgeExistsInD = dist[p] < INF;
      const nd = dist[w] + edge.w;

      snap('relax-exists-check', {
        currentW: w, currentP: p, relaxEdge: { u: w, v: p },
        newDist: nd,
        desc: `Dijkstra.ExisteArista(v, ${NODES[p].label}) = ${edgeExistsInD ? `SÍ (peso actual = ${dist[p]})` : 'NO (no alcanzado aún)'}`,
      });

      if (edgeExistsInD) {
        snap('relax-improve', {
          currentW: w, currentP: p, relaxEdge: { u: w, v: p },
          newDist: nd,
          desc: `D.Peso(v,${NODES[w].label}) + G.Peso(${NODES[w].label},${NODES[p].label}) = ${dist[w]} + ${edge.w} = ${nd}  vs  D.Peso(v,${NODES[p].label}) = ${dist[p]}`,
        });
        if (nd < dist[p]) {
          dist[p] = nd;
          prev[p] = w;
          snap('relax-update', {
            currentW: w, currentP: p, relaxEdge: { u: w, v: p }, newDist: nd,
            desc: `✅ Mejora: Dijkstra.AgregarArista(v, ${NODES[p].label}, ${nd})`,
          });
        }
      } else {
        dist[p] = nd;
        prev[p] = w;
        snap('relax-new-edge', {
          currentW: w, currentP: p, relaxEdge: { u: w, v: p }, newDist: nd,
          desc: `Nuevo camino: Dijkstra.AgregarArista(v, ${NODES[p].label}, ${nd})`,
        });
      }
    }
  }

  snap('done', { desc: '🎉 return Dijkstra — grafo solución con todos los caminos mínimos desde el nodo fuente' });
  return steps;
}

// ── Edge style ────────────────────────────────────────────────────────────────
function getEdgeStyle(edge, cur) {
  if (!cur) return { stroke: '#1e293b', width: 1.5, mark: 'ah-d' };
  if (cur.relaxEdge && cur.relaxEdge.u === edge.u && cur.relaxEdge.v === edge.v)
    return { stroke: '#f59e0b', width: 3, mark: 'ah-r' };
  // tree edge
  if (cur.prev[edge.v] === edge.u && cur.dist[edge.v] < Infinity)
    return { stroke: '#16a34a', width: 2.5, mark: 'ah-t' };
  if (cur.visited.has(edge.u) && cur.visited.has(edge.v))
    return { stroke: '#14532d', width: 1.5, mark: 'ah-v' };
  return { stroke: '#1e293b', width: 1.5, mark: 'ah-d' };
}

// ── Node style ────────────────────────────────────────────────────────────────
function getNodeStyle(id, cur) {
  if (!cur) return { fill: '#0a1422', stroke: '#1e3a5f', txt: '#475569', glow: false };
  const { visited, currentW, currentP, dist } = cur;
  if (visited.has(id))
    return { fill: '#052e16', stroke: '#22c55e', txt: '#4ade80', glow: true };
  if (id === currentW)
    return { fill: '#1e1b4b', stroke: '#818cf8', txt: '#c7d2fe', glow: true };
  if (id === currentP && cur.relaxEdge)
    return { fill: '#422006', stroke: '#f59e0b', txt: '#fcd34d', glow: true };
  if (dist[id] < Infinity)
    return { fill: '#0c2a4a', stroke: '#3b82f6', txt: '#93c5fd', glow: true };
  return { fill: '#0a1422', stroke: '#1e3a5f', txt: '#475569', glow: false };
}

// ── SVG helpers ───────────────────────────────────────────────────────────────
function edgePath(nu, nv, curve) {
  if (curve) {
    const { cx, cy } = curve;
    // start: from nu toward ctrl
    const dxs = cx - nu.x, dys = cy - nu.y;
    const ls = Math.sqrt(dxs*dxs + dys*dys);
    const sx = nu.x + (dxs/ls)*R, sy = nu.y + (dys/ls)*R;
    // end: from ctrl toward nv, offset by R+6 from center
    const dxe = nv.x - cx, dye = nv.y - cy;
    const le = Math.sqrt(dxe*dxe + dye*dye);
    const ex = nv.x - (dxe/le)*(R+6), ey = nv.y - (dye/le)*(R+6);
    // label at bezier midpoint t=0.5
    const lx = 0.25*nu.x + 0.5*cx + 0.25*nv.x;
    const ly = 0.25*nu.y + 0.5*cy + 0.25*nv.y;
    return { d: `M ${sx},${sy} Q ${cx},${cy} ${ex},${ey}`, lx, ly };
  } else {
    const dx = nv.x - nu.x, dy = nv.y - nu.y;
    const len = Math.sqrt(dx*dx + dy*dy);
    const nx = dx/len, ny = dy/len;
    const sx = nu.x + nx*R, sy = nu.y + ny*R;
    const ex = nv.x - nx*(R+6), ey = nv.y - ny*(R+6);
    // label slightly offset perpendicular
    const lx = (nu.x + nv.x)/2 - ny*13;
    const ly = (nu.y + nv.y)/2 + nx*13;
    return { d: `M ${sx},${sy} L ${ex},${ey}`, lx, ly };
  }
}

// ── Pseudocode line ───────────────────────────────────────────────────────────
function PLine({ line, stepType, accent = '#818cf8', accentBg = '#0d0d2e', hlTxt = '#c7d2fe' }) {
  if (line.header) return (
    <div style={{
      color: '#fbbf24', fontWeight: 800, fontSize: 11.5,
      padding: '3px 0', borderBottom: '1px solid #1e3a5f', marginBottom: 3,
    }}>
      {line.text}
    </div>
  );
  const isActive = line.hl?.includes(stepType);
  return (
    <div style={{
      padding: '1.5px 5px',
      background: isActive ? accentBg : 'transparent',
      color: isActive ? hlTxt : '#1e3a5f',
      borderLeft: isActive ? `3px solid ${accent}` : '3px solid transparent',
      borderRadius: 3,
      fontSize: 10.5, fontFamily: 'monospace', whiteSpace: 'pre',
      transition: 'all 0.3s',
    }}>
      {line.text}
    </div>
  );
}

// ── Dijkstra mini solution graph ──────────────────────────────────────────────
function DijkstraMiniGraph({ cur, source }) {
  if (!cur) return null;
  const { dist, prev, visited, candidates, currentW, currentP } = cur;

  // Tree edges: prev[v] → v for all reachable non-source nodes
  const treeEdges = NODES.filter(nd => nd.id !== source && prev[nd.id] !== null);

  return (
    <svg viewBox="0 0 580 390" style={{ width: '100%', display: 'block', marginTop: 4 }}>
      <defs>
        {[
          { id: 'mah-g', fill: '#22c55e' },
          { id: 'mah-b', fill: '#3b82f6' },
          { id: 'mah-a', fill: '#f59e0b' },
        ].map(({ id, fill }) => (
          <marker key={id} id={id} markerWidth="8" markerHeight="6"
            refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill={fill} />
          </marker>
        ))}
      </defs>

      {/* Tree edges */}
      {treeEdges.map((nd) => {
        const u = prev[nd.id], v = nd.id;
        const nu = NODES[u], nv = NODES[v];
        // Use same curve as original if exists
        const origEdge = EDGES.find(e => e.u === u && e.v === v);
        const { d, lx, ly } = edgePath(nu, nv, origEdge?.curve ?? null);
        const isRelaxing = cur.relaxEdge && cur.relaxEdge.u === u && cur.relaxEdge.v === v;
        const stroke = isRelaxing ? '#f59e0b' : '#22c55e';
        const mark   = isRelaxing ? 'mah-a' : 'mah-g';
        // Edge label = individual weight (not accumulated)
        const edgeW = origEdge ? origEdge.w : '?';
        return (
          <g key={v}>
            <path d={d} fill="none" stroke={stroke} strokeWidth={2.5}
              markerEnd={`url(#${mark})`}
              style={{ transition: 'stroke 0.3s' }} />
            <rect x={lx-9} y={ly-8} width={18} height={14} rx={3} fill="#04090f" />
            <text x={lx} y={ly+4} textAnchor="middle"
              fontSize={11} fontWeight={700} fill={stroke}>{edgeW}</text>
          </g>
        );
      })}

      {/* Nodes */}
      {NODES.map(({ id, label, x, y }) => {
        const s = getNodeStyle(id, cur);
        return (
          <g key={id}>
            {s.glow && (
              <circle cx={x} cy={y} r={26} fill={`${s.stroke}22`}
                style={{ transition: 'all 0.3s' }} />
            )}
            <circle cx={x} cy={y} r={R}
              fill={s.fill} stroke={s.stroke} strokeWidth={2.5}
              style={{ transition: 'all 0.3s' }} />
            <text x={x} y={y+5} textAnchor="middle"
              fontSize={14} fontWeight={800} fill={s.txt}
              style={{ transition: 'fill 0.3s' }}>
              {label}
            </text>
            {/* Accumulated distance from source */}
            <text x={x} y={y+38} textAnchor="middle"
              fontSize={10} fontWeight={700}
              fill={dist[id] === Infinity ? '#334155' : s.stroke}
              style={{ transition: 'fill 0.3s' }}>
              {dist[id] === Infinity ? '∞' : dist[id]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Variables panel ───────────────────────────────────────────────────────────
function VarsPanel({ cur, source }) {
  if (!cur) return null;
  const { visited, candidates, auxCandidatos, currentW, currentP, currentMin, newDist, dist, prev } = cur;

  const visitStr   = [...visited].map(i => NODES[i].label).join(', ') || '∅';
  const candStr    = [...candidates].map(i => NODES[i].label).join(', ') || '∅';
  const auxCandStr = auxCandidatos.size > 0 ? [...auxCandidatos].map(i => NODES[i].label).join(', ') : null;

  const showMin  = currentMin !== null;
  const showW    = currentW !== null;
  const showP    = currentP !== null;
  const showNewD = newDist !== null;

  function Row({ name, val, col = '#93c5fd' }) {
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5, gap: 6 }}>
        <span style={{ color: '#475569', fontSize: 10.5, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
          {name}
        </span>
        <span style={{ color: col, fontWeight: 700, fontSize: 10.5, fontFamily: 'monospace', textAlign: 'right' }}>
          {val}
        </span>
      </div>
    );
  }

  return (
    <div style={{
      background: '#04090f', border: '1px solid #1e3a5f',
      borderRadius: 8, padding: '8px 10px', fontSize: 11,
    }}>
      <div style={{ color: '#fbbf24', fontWeight: 800, marginBottom: 8 }}>📌 Variables</div>

      <Row name="Visitados"     val={`{${visitStr}}`} col="#22c55e" />
      <Row name="Candidatos"    val={`{${candStr}}`}  col="#3b82f6" />
      {auxCandStr !== null && (
        <Row name="auxCandidatos" val={`{${auxCandStr}}`} col="#7dd3fc" />
      )}

      <div style={{ borderTop: '1px solid #1e293b', margin: '6px 0' }} />

      {showMin  && <Row name="min"                   val={currentMin === Infinity ? '∞' : currentMin} col="#f59e0b" />}
      {showW    && <Row name="w"                     val={NODES[currentW].label}                      col="#818cf8" />}
      {showP    && <Row name="p"                     val={NODES[currentP].label}                      col="#f59e0b" />}
      {showNewD && <Row name="D.Peso(v,w)+G.Peso(w,p)" val={newDist}                                 col="#fcd34d" />}
      {!showMin && !showW && !showP && (
        <div style={{ color: '#1e3a5f', fontSize: 10 }}>— esperando inicio del loop —</div>
      )}

      <div style={{ borderTop: '1px solid #1e293b', margin: '6px 0' }} />

      <div style={{ color: '#475569', fontSize: 10, marginBottom: 2 }}>
        Grafo Dijkstra (árbol de caminos mínimos):
      </div>
      <DijkstraMiniGraph cur={cur} source={source} />
    </div>
  );
}

// ── Distance table ────────────────────────────────────────────────────────────
function DistTable({ cur, source }) {
  if (!cur) return null;
  return (
    <div style={{
      background: '#04090f', border: '1px solid #1e3a5f',
      borderRadius: 8, padding: '8px 10px', fontSize: 11,
    }}>
      <div style={{ color: '#fbbf24', fontWeight: 800, marginBottom: 6 }}>
        📊 Grafo Dijkstra (distancias desde {NODES[source].label})
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['Nodo', 'dist[]', 'vía', 'estado'].map(h => (
              <th key={h} style={{
                color: '#334155', fontWeight: 700, fontSize: 10,
                textAlign: 'left', paddingBottom: 4, borderBottom: '1px solid #1e293b',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {NODES.map(({ id, label }) => {
            const d = cur.dist[id];
            const p = cur.prev[id];
            const vis = cur.visited.has(id);
            const isCur = cur.currentW === id;
            const isP   = cur.currentP === id;
            const inQ   = d < Infinity && !vis;

            const col = vis ? '#22c55e' : isCur ? '#818cf8' : isP ? '#f59e0b' : inQ ? '#3b82f6' : '#334155';
            const status = vis ? '✅ visitado'
                         : isCur ? '⚙ procesando'
                         : isP   ? '🔁 relajando'
                         : inQ   ? '⏳ en cola'
                         : '—';
            return (
              <tr key={id}>
                <td style={{ padding: '3px 4px', color: col, fontWeight: 700 }}>{label}</td>
                <td style={{ padding: '3px 4px', color: d === Infinity ? '#334155' : col, fontWeight: 700 }}>
                  {d === Infinity ? '∞' : d}
                </td>
                <td style={{ padding: '3px 4px', color: '#475569' }}>
                  {p !== null ? NODES[p].label : id === source ? 'fuente' : '—'}
                </td>
                <td style={{ padding: '3px 4px', color: col, fontSize: 10 }}>{status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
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

// ── Main ──────────────────────────────────────────────────────────────────────
export default function DijkstraVisualizer() {
  const [source, setSource] = useState(0);
  const [steps, setSteps]   = useState([]);
  const [si, setSi]         = useState(0);
  const [play, setPlay]     = useState(false);
  const [spd, setSpd]       = useState(1000);
  const timer = useRef(null);

  function start(src) {
    const s = src ?? source;
    setSteps(generateSteps(s));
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

  const isInit       = cur?.type === 'init' || cur?.type === 'init-neighbors';
  const isRelax      = ['relax-edge-check','relax-exists-check','relax-improve','relax-update','relax-new-edge'].includes(cur?.type);
  const isDone       = cur?.type === 'done';

  const phaseLabel = isDone  ? '✅ COMPLETADO'
                   : isRelax ? '🔁 RELAJANDO'
                   : isInit  ? '🚀 INICIALIZANDO'
                   : cur?.type === 'add-visited' ? '📍 VISITAR'
                   : cur?.type === 'find-min-done' || cur?.type === 'find-min-scan' || cur?.type === 'while-check' ? '🎯 EXTRAER MÍNIMO'
                   : '⚙ PROCESANDO';

  const phaseColor = isDone  ? '#22c55e'
                   : isRelax ? '#f59e0b'
                   : isInit  ? '#3b82f6'
                   : '#818cf8';

  const loopAccent   = isRelax ? '#f59e0b' : '#818cf8';
  const loopBg       = isRelax ? '#2a1500' : '#0d0d2e';
  const loopTxt      = isRelax ? '#fcd34d' : '#c7d2fe';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg,#020609 0%,#07091f 60%,#020609 100%)',
      color: '#f1f5f9',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: '16px 12px',
    }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <h1 style={{
          fontSize: 22, fontWeight: 900, margin: 0,
          background: 'linear-gradient(90deg,#818cf8,#f59e0b,#22c55e)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Dijkstra — Visualizador Interactivo
        </h1>
        <p style={{ color: '#1e3a5f', fontSize: 11, margin: '3px 0 0' }}>
          Camino más corto · Greedy · O(V²) con lista · O((V+E) log V) con heap
        </p>
      </div>

      {/* Source selector */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#475569' }}>Nodo fuente:</span>
          <div style={{ display: 'flex', gap: 4 }}>
            {NODES.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => { setSource(id); start(id); }}
                style={{
                  width: 34, height: 34, borderRadius: '50%', border: 'none',
                  background: source === id ? '#818cf8' : '#0d1f3c',
                  color: source === id ? '#fff' : '#475569',
                  fontWeight: 800, fontSize: 13, cursor: 'pointer',
                  boxShadow: source === id ? '0 0 10px #818cf888' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <Btn onClick={() => start()} bg="#3730a3" color="#c7d2fe">▶ Visualizar</Btn>
      </div>

      {/* Phase badge */}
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

      {/* Main 2-column */}
      {cur && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>

          {/* ── Left: graph SVG ── */}
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <div style={{
              background: '#04090f', border: '1px solid #1e3a5f',
              borderRadius: 10, padding: '10px',
            }}>
              <svg viewBox="0 0 580 390" style={{ width: '100%', display: 'block' }}>
                <defs>
                  {[
                    { id: 'ah-d', fill: '#1e293b' },
                    { id: 'ah-r', fill: '#f59e0b' },
                    { id: 'ah-t', fill: '#16a34a' },
                    { id: 'ah-v', fill: '#14532d' },
                  ].map(({ id, fill }) => (
                    <marker key={id} id={id} markerWidth="8" markerHeight="6"
                      refX="7" refY="3" orient="auto">
                      <polygon points="0 0, 8 3, 0 6" fill={fill} />
                    </marker>
                  ))}
                </defs>

                {/* Edges */}
                {EDGES.map((edge, i) => {
                  const nu = NODES[edge.u], nv = NODES[edge.v];
                  const { d, lx, ly } = edgePath(nu, nv, edge.curve);
                  const { stroke, width, mark } = getEdgeStyle(edge, cur);
                  return (
                    <g key={i}>
                      <path
                        d={d} fill="none"
                        stroke={stroke} strokeWidth={width}
                        markerEnd={`url(#${mark})`}
                        style={{ transition: 'stroke 0.3s, stroke-width 0.3s' }}
                      />
                      <rect x={lx-9} y={ly-8} width={18} height={14} rx={3} fill="#04090f" />
                      <text x={lx} y={ly+4} textAnchor="middle"
                        fontSize={11} fontWeight={700} fill={stroke}
                        style={{ transition: 'fill 0.3s' }}>
                        {edge.w}
                      </text>
                    </g>
                  );
                })}

                {/* Nodes */}
                {NODES.map(({ id, label, x, y }) => {
                  const s = getNodeStyle(id, cur);
                  const isCand = cur.candidates.has(id);
                  return (
                    <g key={id}>
                      {s.glow && (
                        <circle cx={x} cy={y} r={27} fill={`${s.stroke}22`}
                          style={{ transition: 'all 0.3s' }} />
                      )}
                      <circle cx={x} cy={y} r={R}
                        fill={s.fill} stroke={s.stroke} strokeWidth={2.5}
                        style={{ transition: 'all 0.3s' }} />
                      <text x={x} y={y+5} textAnchor="middle"
                        fontSize={14} fontWeight={800} fill={s.txt}
                        style={{ transition: 'fill 0.3s' }}>
                        {label}
                      </text>
                      {/* Distance label below node */}
                      <text x={x} y={y+38} textAnchor="middle"
                        fontSize={10} fontWeight={700}
                        fill={cur.dist[id] === Infinity ? '#334155' : s.stroke}
                        style={{ transition: 'fill 0.3s' }}>
                        {cur.dist[id] === Infinity ? '∞' : cur.dist[id]}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Legend */}
              <div style={{
                display: 'flex', gap: 8, flexWrap: 'wrap',
                paddingTop: 6, borderTop: '1px solid #0d1f3c',
              }}>
                {[
                  ['#22c55e', 'Visitado (definitivo)'],
                  ['#818cf8', 'Procesando (w)'],
                  ['#f59e0b', 'Relajando (p)'],
                  ['#3b82f6', 'En cola'],
                  ['#16a34a', 'Árbol de caminos'],
                  ['#f59e0b', 'Arista relajada'],
                ].map(([c, label]) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
                    <span style={{ color: '#334155' }}>{label}</span>
                  </div>
                ))}
              </div>

              {/* Step description */}
              <div style={{
                marginTop: 10,
                background: '#070f1c', border: '1px solid #1e3a5f',
                borderRadius: 8, padding: '8px 12px',
                fontSize: 12, color: '#cbd5e1', textAlign: 'center',
                minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}>
                <span style={{ color: '#1e3a5f', fontSize: 10, whiteSpace: 'nowrap' }}>
                  Paso {si + 1}/{steps.length} ·
                </span>
                {cur.desc}
              </div>

              {/* Progress bar */}
              <div style={{ marginTop: 8, height: 3, background: '#0d1f3c', borderRadius: 2 }}>
                <div style={{
                  width: `${pct}%`, height: '100%',
                  background: 'linear-gradient(90deg,#818cf8,#f59e0b,#22c55e)',
                  borderRadius: 2, transition: 'width 0.3s',
                }} />
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
                <Btn onClick={() => { setPlay(false); setSi(0); }}>⏮</Btn>
                <Btn onClick={() => { setPlay(false); setSi(p => Math.max(0, p - 1)); }}>◀</Btn>
                <Btn
                  onClick={() => setPlay(p => !p)}
                  bg={play ? '#7f1d1d' : '#14532d'}
                  color={play ? '#fca5a5' : '#86efac'}
                >
                  {play ? '⏸ Pausar' : '▶ Reproducir'}
                </Btn>
                <Btn onClick={() => { setPlay(false); setSi(p => Math.min(steps.length - 1, p + 1)); }}>▶</Btn>
                <Btn onClick={() => { setPlay(false); setSi(steps.length - 1); }}>⏭</Btn>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ fontSize: 10, color: '#1e3a5f' }}>Lento</span>
                  <input type="range" min={100} max={1400} step={50} value={1500 - spd}
                    onChange={e => setSpd(1500 - Number(e.target.value))} style={{ width: 80 }} />
                  <span style={{ fontSize: 10, color: '#1e3a5f' }}>Rápido</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right: pseudocode + dist table ── */}
          <div style={{ width: 440, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>

            {/* Init pseudocode */}
            <div style={{
              background: '#04090f',
              border: `1.5px solid ${isInit ? '#3b82f6' : '#1e3a5f'}`,
              borderRadius: 8, padding: '8px 10px',
              boxShadow: isInit ? '0 0 12px #3b82f633' : 'none',
              transition: 'all 0.3s',
            }}>
              {INIT_LINES.map(l => (
                <PLine key={l.id} line={l} stepType={cur.type}
                  accent="#3b82f6" accentBg="#051a38" hlTxt="#93c5fd" />
              ))}
            </div>

            {/* Loop pseudocode */}
            <div style={{
              background: '#04090f',
              border: `1.5px solid ${!isInit && !isDone ? loopAccent : '#1e3a5f'}`,
              borderRadius: 8, padding: '8px 10px',
              boxShadow: !isInit && !isDone ? `0 0 12px ${loopAccent}33` : 'none',
              transition: 'all 0.3s',
            }}>
              {LOOP_LINES.map(l => (
                <PLine key={l.id} line={l} stepType={cur.type}
                  accent={loopAccent} accentBg={loopBg} hlTxt={loopTxt} />
              ))}
            </div>

            {/* Variables panel */}
            <VarsPanel cur={cur} source={source} />

            {/* Dist table */}
            <DistTable cur={cur} source={source} />
          </div>
        </div>
      )}

      {!cur && (
        <div style={{ textAlign: 'center', color: '#1e3a5f', marginTop: 60, fontSize: 15 }}>
          👆 Seleccioná un nodo fuente y pulsa <b style={{ color: '#3730a3' }}>Visualizar</b>
        </div>
      )}
    </div>
  );
}
