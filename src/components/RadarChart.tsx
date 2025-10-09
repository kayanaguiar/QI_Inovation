"use client";

import { CATEGORIES } from "@/lib/types";
import { useEffect, useRef, useState } from "react";

type Props = {
  categoryScores: Record<string, number>;
  className?: string;
};

export default function RadarChart({ categoryScores, className = "" }: Props) {
  const categories = Object.keys(CATEGORIES);

  const svgContainerRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(300);
  useEffect(() => {
    const el = svgContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width;
      setW(Math.min(520, Math.max(260, Math.floor(w))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = W;
  const cx = W / 2;
  const cy = H / 2;

  // AJUSTE DEFINITIVO 1: Geometria mais compacta para NUNCA encostar na borda.
  // O raio do gráfico e a distância dos textos foram reduzidos agressivamente
  // para criar uma margem de segurança muito maior nas laterais.
  const isNarrow = W < 360;
  const R = Math.round(W * 0.26);
  const labelDistance = R + Math.round(W * (isNarrow ? 0.09 : 0.11));

  const labelFont = Math.max(10, Math.min(13, Math.round(W * 0.035)));
  const valueFont = Math.max(11, Math.min(14, Math.round(W * 0.04)));
  const ringFont = Math.max(9, Math.round(W * 0.03));
  const tickDy = Math.max(13, Math.round(W * 0.042)); // Aumentado para mais espaço vertical
  const sideDx = isNarrow ? 6 : 8;

  const angleAt = (i: number) =>
    (i * 2 * Math.PI) / categories.length - Math.PI / 2;

  const pointAt = (i: number, pct: number) => {
    const a = angleAt(i);
    const d = (Math.max(0, Math.min(100, pct)) / 100) * R;
    return { x: cx + d * Math.cos(a), y: cy + d * Math.sin(a) };
  };

  const gridCircles = [20, 40, 60, 80, 100].map((p) => (
    <circle
      key={p}
      cx={cx}
      cy={cy}
      r={(p / 100) * R}
      fill="none"
      stroke="rgba(255,255,255,0.1)"
      strokeWidth={Math.max(1, Math.round(W * 0.003))}
    />
  ));
  const gridLines = categories.map((_, i) => {
    const a = angleAt(i);
    return (
      <line
        key={i}
        x1={cx}
        y1={cy}
        x2={cx + R * Math.cos(a)}
        y2={cy + R * Math.sin(a)}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={Math.max(1, Math.round(W * 0.003))}
      />
    );
  });

  const pts = categories.map((c, i) => pointAt(i, categoryScores[c] ?? 0));
  const polygon = pts.map((p) => `${p.x},${p.y}`).join(" ");

  const presetBreaks: Record<string, string> = {
    "Memória Curta": "Memória\nCurta",
    "Sequência Numérica": "Sequência\nNumérica",
    "Sequências Numéricas": "Sequências\nNuméricas",
    "Padrões Visuais": "Padrões\nVisuais",
    "Atenção/Cálculo": "Atenção/\nCálculo",
    "Raciocínio Lógico": "Raciocínio\nLógico",
  };

  const labels = categories.map((c, i) => {
    const a = angleAt(i);
    const lx = cx + labelDistance * Math.cos(a);
    const ly = cy + labelDistance * Math.sin(a);

    const raw = CATEGORIES[c as keyof typeof CATEGORIES] ?? c;
    const lines = (presetBreaks[raw] ?? raw).split("\n");

    const cos = Math.cos(a);
    let anchor: "start" | "end" | "middle" = "middle";
    let dx = 0;
    
    if (cos > 0.35) {
      anchor = "start";
      dx = sideDx;
    } else if (cos < -0.35) {
      anchor = "end";
      dx = -sideDx;
    }
    
    // AJUSTE DEFINITIVO 2: Lógica de espaçamento vertical para NUNCA sobrepor.
    // O texto do nome é deslocado para cima e o da pontuação para baixo,
    // criando um espaço garantido entre eles em TODOS os casos.
    const labelYOffset = lines.length > 1 ? Math.round(tickDy * 0.5) : 4;
    const scoreYOffset = lines.length > 1 ? tickDy + 4 : tickDy - 1;

    const score = categoryScores[c] ?? 0;

    return (
      <g key={c}>
        <text
          x={lx + dx}
          y={ly - labelYOffset}
          textAnchor={anchor}
          fill="white"
          fontSize={labelFont}
          fontWeight={600}
        >
          {lines.map((t, j) => (
            <tspan key={j} x={lx + dx} dy={j === 0 ? 0 : tickDy}>
              {t}
            </tspan>
          ))}
        </text>

        <text
          x={lx + dx}
          y={ly + scoreYOffset}
          textAnchor={anchor}
          fill="#00D1B2"
          fontSize={valueFont}
          fontWeight={700}
        >
          {score}%
        </text>
      </g>
    );
  });

  return (
    <div className={`text-center ${className}`}>
      <h3
        className="text-2xl sm:text-3xl font-bold text-white mb-6"
        style={{ fontFamily: "Poppins, sans-serif" }}
      >
        Desempenho por Área
      </h3>

      <div ref={svgContainerRef} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-8 overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height={W}
          className="mx-auto overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          {gridCircles}
          {gridLines}
          <polygon
            points={polygon}
            fill="rgba(108, 92, 231, 0.22)"
            stroke="#6C5CE7"
            strokeWidth={Math.max(2, Math.round(W * 0.006))}
          />
          {pts.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={Math.max(3, Math.round(W * 0.012))}
              fill="#00D1B2"
              stroke="white"
              strokeWidth={Math.max(1.5, Math.round(W * 0.004))}
            />
          ))}
          {[20, 40, 60, 80, 100].map((p) => (
            <text
              key={p}
              x={cx}
              y={cy - (p / 100) * R}
              textAnchor="middle"
              fill="#AAB2C8"
              fontSize={ringFont}
            >
              {p}%
            </text>
          ))}
          {labels}
        </svg>

        <p className="mt-6 text-sm text-[#AAB2C8]">
          Cada eixo representa sua porcentagem de acertos na categoria
        </p>
      </div>
    </div>
  );
}