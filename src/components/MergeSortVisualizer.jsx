import { useState, useEffect, useRef, useCallback } from "react";

// ─── Colores ────────────────────────────────────────────────────────────────
const COLORS = {
  default:   "#4A90D9",
  comparing: "#F5A623",
  merging:   "#E74C3C",
  sorted:    "#2ECC71",
  pivot:     "#9B59B6",
  inactive:  "#BDC3C7",
};

// ─── Generador de pasos ──────────────────────────────────────────────────────
function generateSteps(initialArray) {
  const steps = [];
  const arr = [...initialArray];

  function merge(arr, inicio, fin, depth) {
    const medio = Math.floor((inicio + fin) / 2);
    const R = [];
    let i = inicio;
    let j = medio + 1;

    steps.push({
      array: [...arr],
      highlight: Array.from({ length: arr.length }, (_, idx) =>
        idx >= inicio && idx <= fin ? "merging" : "inactive"
      ),
      description: `🔀 Merge(S, ${inicio}, ${fin}) — combinando mitades [${inicio}..${medio}] y [${medio + 1}..${fin}]`,
      depth,
      phase: "merge",
      inicio, fin, medio,
    });

    for (let k = 0; k <= fin - inicio; k++) {
      const highlightArr = Array.from({ length: arr.length }, (_, idx) =>
        idx >= inicio && idx <= fin ? "merging" : "inactive"
      );
      if (i <= medio) highlightArr[i] = "comparing";
      if (j <= fin)   highlightArr[j] = "comparing";

      if (j > fin || arr[i] <= arr[j]) {
        R[k] = arr[i];
        steps.push({
          array: [...arr],
          highlight: highlightArr,
          description: `  ↳ S[${k}] ← S[${i}]=${arr[i]}  (j>${fin} ó S[${i}]≤S[${j <= fin ? j : "?"}])`,
          depth, phase: "compare", inicio, fin, medio,
        });
        i++;
      } else {
        R[k] = arr[j];
        steps.push({
          array: [...arr],
          highlight: highlightArr,
          description: `  ↳ S[${k}] ← S[${j}]=${arr[j]}`,
          depth, phase: "compare", inicio, fin, medio,
        });
        j++;
      }
    }

    for (let k = 0; k <= fin - inicio; k++) {
      arr[inicio + k] = R[k];
    }

    const doneHighlight = Array.from({ length: arr.length }, (_, idx) =>
      idx >= inicio && idx <= fin ? "sorted" : "inactive"
    );
    steps.push({
      array: [...arr],
      highlight: doneHighlight,
      description: `  ✅ Segmento [${inicio}..${fin}] ordenado: [${arr.slice(inicio, fin + 1).join(", ")}]`,
      depth, phase: "merged", inicio, fin, medio,
    });
  }

  function mergeSort(arr, inicio, fin, depth) {
    steps.push({
      array: [...arr],
      highlight: Array.from({ length: arr.length }, (_, idx) =>
        idx >= inicio && idx <= fin ? "pivot" : "inactive"
      ),
      description: `📂 MergeSort(S, ${inicio}, ${fin})  — ${inicio < fin ? `medio=${Math.floor((fin + inicio) / 2)}` : "base: un solo elemento"}`,
      depth, phase: "split", inicio, fin,
      medio: Math.floor((fin + inicio) / 2),
    });

    if (inicio < fin) {
      const medio = Math.floor((fin + inicio) / 2);
      mergeSort(arr, inicio, medio, depth + 1);
      mergeSort(arr, medio + 1, fin, depth + 1);
      merge(arr, inicio, fin, depth);
    }
  }

  mergeSort(arr, 0, arr.length - 1, 0);

  // Paso final: todo ordenado
  steps.push({
    array: [...arr],
    highlight: new Array(arr.length).fill("sorted"),
    description: "🎉 ¡Arreglo completamente ordenado!",
    depth: 0, phase: "done", inicio: 0, fin: arr.length - 1,
  });

  return steps;
}

// ─── Barra individual ────────────────────────────────────────────────────────
function Bar({ value, color, maxValue, index, isActive }) {
  const height = Math.max(8, (value / maxValue) * 180);
  const bg = COLORS[color] || COLORS.default;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transition: "all 0.3s" }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: bg, minHeight: 16 }}>{value}</span>
      <div
        style={{
          width: 38,
          height,
          background: bg,
          borderRadius: "6px 6px 2px 2px",
          boxShadow: isActive ? `0 0 14px ${bg}99` : "none",
          transition: "all 0.35s ease",
          border: isActive ? `2px solid ${bg}` : "2px solid transparent",
        }}
      />
      <span style={{ fontSize: 10, color: "#888" }}>{index}</span>
    </div>
  );
}

// ─── Leyenda ─────────────────────────────────────────────────────────────────
function Legend() {
  const items = [
    { color: "default",   label: "Sin procesar" },
    { color: "pivot",     label: "Dividiendo" },
    { color: "merging",   label: "Fusionando" },
    { color: "comparing", label: "Comparando" },
    { color: "sorted",    label: "Ordenado" },
    { color: "inactive",  label: "Fuera de rango" },
  ];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: 8 }}>
      {items.map(({ color, label }) => (
        <div key={color} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
          <div style={{ width: 14, height: 14, borderRadius: 3, background: COLORS[color] }} />
          <span style={{ color: "#ccc" }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Pseudo‑código ───────────────────────────────────────────────────────────
function PseudoCode({ phase }) {
  const msLines = [
    { id: "ms1", text: "si inicio < fin", phases: ["split"] },
    { id: "ms2", text: "  medio ← (fin + inicio) / 2", phases: ["split"] },
    { id: "ms3", text: "  MergeSort(S, inicio, medio)", phases: ["split"] },
    { id: "ms4", text: "  MergeSort(S, medio+1, fin)", phases: ["split"] },
    { id: "ms5", text: "  Merge(S, inicio, fin)", phases: ["merge", "compare", "merged"] },
    { id: "ms6", text: "fin si", phases: [] },
  ];
  const mgLines = [
    { id: "mg1", text: "R ← inicializarVector(fin−inicio+1)", phases: ["merge"] },
    { id: "mg2", text: "medio ← (inicio+fin)/2", phases: ["merge"] },
    { id: "mg3", text: "i ← inicio ; j ← medio+1", phases: ["merge"] },
    { id: "mg4", text: "para k=0 hasta fin−inicio", phases: ["compare"] },
    { id: "mg5", text: "  si (j>fin O S[i]≤S[j])", phases: ["compare"] },
    { id: "mg6", text: "    S[k] ← S[i]; i ← i+1", phases: ["compare"] },
    { id: "mg7", text: "  sino S[k] ← S[j]; j ← j+1", phases: ["compare"] },
    { id: "mg8", text: "  fin si", phases: [] },
    { id: "mg9", text: "fin para", phases: [] },
    { id: "mg10", text: "para k=0 hasta fin−inicio", phases: ["merged"] },
    { id: "mg11", text: "  S[inicio+k] ← R[k]", phases: ["merged"] },
    { id: "mg12", text: "fin para", phases: [] },
  ];

  const block = (title, lines) => (
    <div style={{ background: "#1a1f2e", borderRadius: 8, padding: "10px 14px", fontSize: 12, fontFamily: "monospace", lineHeight: 1.7, flex: 1, minWidth: 200 }}>
      <div style={{ color: "#7dd3fc", fontWeight: 700, marginBottom: 6, fontSize: 13 }}>{title}</div>
      {lines.map(l => {
        const active = l.phases.includes(phase);
        return (
          <div key={l.id} style={{
            color: active ? "#fde68a" : "#94a3b8",
            background: active ? "#2d3748" : "transparent",
            borderLeft: active ? "3px solid #f5a623" : "3px solid transparent",
            paddingLeft: 6, borderRadius: 3,
            transition: "all 0.3s",
            whiteSpace: "pre",
          }}>
            {l.text}
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{ display: "flex", gap: 12 }}>
      {block("Algoritmo MergeSort", msLines)}
      {block("Algoritmo Merge", mgLines)}
    </div>
  );
}

// ─── Árbol de llamadas recursivas ─────────────────────────────────────────────
function CallStack({ history }) {
  const last8 = history.slice(-6);
  return (
    <div style={{ background: "#1a1f2e", borderRadius: 8, padding: "10px 14px", fontSize: 12 }}>
      <div style={{ color: "#7dd3fc", fontWeight: 700, marginBottom: 6 }}>Pila de llamadas</div>
      {last8.map((s, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: 6,
          color: i === last8.length - 1 ? "#fde68a" : "#64748b",
          marginLeft: s.depth * 14,
          fontSize: 11,
          transition: "all 0.3s",
        }}>
          <span style={{ color: i === last8.length - 1 ? "#f5a623" : "#475569" }}>{"▶"}</span>
          {s.description}
        </div>
      ))}
    </div>
  );
}

// ─── App principal ───────────────────────────────────────────────────────────
export default function MergeSortVisualizer() {
  const DEFAULT = [38, 27, 43, 3, 9, 82, 10];
  const [inputVal, setInputVal] = useState(DEFAULT.join(", "));
  const [steps, setSteps]     = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed]     = useState(700);
  const [started, setStarted] = useState(false);
  const timerRef = useRef(null);

  const currentStep = steps[stepIdx] || null;

  const parseInput = () => {
    return inputVal.split(/[,\s]+/).map(Number).filter(n => !isNaN(n) && n > 0).slice(0, 12);
  };

  const handleStart = useCallback(() => {
    const arr = parseInput();
    if (arr.length < 2) return;
    const s = generateSteps(arr);
    setSteps(s);
    setStepIdx(0);
    setPlaying(false);
    setStarted(true);
  }, [inputVal]);

  const randomize = () => {
    const n = 7;
    const arr = Array.from({ length: n }, () => Math.floor(Math.random() * 95) + 5);
    setInputVal(arr.join(", "));
  };

  // Auto‑play
  useEffect(() => {
    if (!playing) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setStepIdx(prev => {
        if (prev >= steps.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, speed);
    return () => clearInterval(timerRef.current);
  }, [playing, speed, steps.length]);

  const maxVal = currentStep ? Math.max(...currentStep.array) : 100;
  const history = steps.slice(0, stepIdx + 1).filter(s => s.phase === "split" || s.phase === "merge" || s.phase === "merged");

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      color: "#f1f5f9",
      fontFamily: "'Segoe UI', sans-serif",
      padding: "24px 16px",
    }}>
      {/* Título */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, background: "linear-gradient(90deg, #38bdf8, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          MergeSort — Visualizador Interactivo
        </h1>
        <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 6 }}>
          Observa paso a paso cómo el algoritmo divide y fusiona el arreglo
        </p>
      </div>

      {/* Controles de entrada */}
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 20 }}>
        <input
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          placeholder="Ej: 38, 27, 43, 3, 9, 82, 10"
          style={{
            background: "#1e293b", border: "1px solid #334155", color: "#f1f5f9",
            borderRadius: 8, padding: "8px 14px", fontSize: 14, width: 280,
          }}
        />
        <button onClick={randomize} style={btnStyle("#334155","#f1f5f9")}>🎲 Aleatorio</button>
        <button onClick={handleStart} style={btnStyle("#3b82f6","#fff")}>▶ Iniciar</button>
      </div>

      {started && currentStep && (
        <>
          {/* Barras */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 6, minHeight: 220, marginBottom: 12 }}>
            {currentStep.array.map((val, i) => (
              <Bar
                key={i} value={val} index={i}
                color={currentStep.highlight[i]}
                maxValue={maxVal}
                isActive={["comparing","merging","pivot"].includes(currentStep.highlight[i])}
              />
            ))}
          </div>

          <Legend />

          {/* Info del paso */}
          <div style={{
            margin: "14px auto", maxWidth: 720, background: "#1e293b",
            border: "1px solid #334155", borderRadius: 10, padding: "12px 18px",
            fontSize: 14, color: "#e2e8f0", textAlign: "center",
          }}>
            <span style={{ color: "#94a3b8", fontSize: 12 }}>Paso {stepIdx + 1} / {steps.length} — </span>
            {currentStep.description}
          </div>

          {/* Controles de navegación */}
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 16 }}>
            <button onClick={() => { setPlaying(false); setStepIdx(0); }} style={btnStyle("#334155","#f1f5f9")}>⏮ Inicio</button>
            <button onClick={() => { setPlaying(false); setStepIdx(p => Math.max(0, p - 1)); }} style={btnStyle("#334155","#f1f5f9")}>◀ Anterior</button>
            <button
              onClick={() => setPlaying(p => !p)}
              style={btnStyle(playing ? "#ef4444" : "#22c55e", "#fff")}
            >
              {playing ? "⏸ Pausar" : "▶ Reproducir"}
            </button>
            <button onClick={() => { setPlaying(false); setStepIdx(p => Math.min(steps.length - 1, p + 1)); }} style={btnStyle("#334155","#f1f5f9")}>Siguiente ▶</button>
            <button onClick={() => { setPlaying(false); setStepIdx(steps.length - 1); }} style={btnStyle("#334155","#f1f5f9")}>⏭ Final</button>
          </div>

          {/* Velocidad */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 20 }}>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>Lento</span>
            <input type="range" min={100} max={1500} step={100} value={1600 - speed}
              onChange={e => setSpeed(1600 - Number(e.target.value))}
              style={{ width: 140 }}
            />
            <span style={{ fontSize: 12, color: "#94a3b8" }}>Rápido</span>
          </div>

          {/* Pseudo-código + pila */}
          <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>
            <PseudoCode phase={currentStep.phase} />
            <CallStack history={history} />
          </div>
        </>
      )}

      {!started && (
        <div style={{ textAlign: "center", color: "#475569", marginTop: 60, fontSize: 18 }}>
          👆 Ingresa un arreglo y pulsa <strong style={{ color: "#3b82f6" }}>Iniciar</strong> para comenzar
        </div>
      )}
    </div>
  );
}

function btnStyle(bg, color) {
  return {
    background: bg, color, border: "none", borderRadius: 8,
    padding: "8px 18px", fontSize: 14, cursor: "pointer", fontWeight: 600,
    transition: "opacity 0.2s",
  };
}
