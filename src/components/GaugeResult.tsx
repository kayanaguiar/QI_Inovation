"use client";
import React from "react";

interface GaugeResultProps {
  qiScore: number;      // ex.: 55..145
  percentile: number;
  className?: string;
}

/** converte um valor (min..max) para ângulo 180..0 (arco superior da esquerda p/ direita) */
function valueToAngle(v: number, min: number, max: number) {
  const norm = Math.max(0, Math.min(1, (v - min) / (max - min)));
  return 180 - norm * 180; // 55 -> 180°, 145 -> 0°
}

/** ponto no arco dado um ângulo (graus) */
function polar(
  cx: number,
  cy: number,
  r: number,
  deg: number
): [number, number] {
  const rad = (deg * Math.PI) / 180;
  const x = cx + r * Math.cos(rad);
  const y = cy - r * Math.sin(rad); // y invertido no SVG
  return [x, y];
}

/** path SVG de arco entre dois ângulos, no sentido esquerda→direita */
function arcPath(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number
) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const largeArc = Math.abs(a1 - a0) > 180 ? 1 : 0;
  // sweep-flag = 1 (horário) para seguir esquerda -> direita no semicírculo superior
  return `M ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1}`;
}

export function GaugeResult({ qiScore, percentile, className = "" }: GaugeResultProps) {
  // geometria base (compatível com o seu SVG atual)
  const min = 55;
  const max = 145;
  const cx = 100;
  const cy = 90;
  const r = 80;

  // ângulo do ponteiro a partir do valor
  const ang = valueToAngle(qiScore, min, max);
  const rad = (ang * Math.PI) / 180;
  const needleLen = 60;

  // quebras de cores (ajuste como preferir)
  const BREAK1 = 85;   // laranja até 85
  const BREAK2 = 115;  // verde até 115, depois ciano

  // paths dinâmicos (todos usando o MESMO mapeamento do ponteiro)
  const arcBg = arcPath(cx, cy, r, valueToAngle(min, min, max), valueToAngle(max, min, max));
  const arcOrange = arcPath(cx, cy, r, valueToAngle(min, min, max), valueToAngle(BREAK1, min, max));
  const arcGreen  = arcPath(cx, cy, r, valueToAngle(BREAK1, min, max), valueToAngle(BREAK2, min, max));
  const arcCyan   = arcPath(cx, cy, r, valueToAngle(BREAK2, min, max), valueToAngle(max, min, max));

  const getScoreColor = (qi: number) => {
    if (qi >= 130) return "text-green-400";
    if (qi >= 115) return "text-[#00D1B2]";
    if (qi >= 85)  return "text-blue-400";
    if (qi >= 70)  return "text-yellow-400";
    return "text-orange-400";
  };
  const getScoreLabel = (qi: number) => {
    if (qi >= 130) return "Inteligência Brilhante";
    if (qi >= 115) return "Desempenho Elevado";
    if (qi >= 85)  return "Inteligência Sólida";
    if (qi >= 70)  return "Potencial em Desenvolvimento";
    return "Baixo";
  };

  return (
    <div className={`text-center ${className}`}>
      <div className="relative w-64 h-32 mx-auto mb-8">
        <svg className="w-full h-full" viewBox="0 0 200 100">
          {/* trilho */}
          <path d={arcBg} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" strokeLinecap="round" />
          {/* segmentos alinhados ao mesmo mapeamento */}
          <path d={arcOrange} fill="none" stroke="#f97316" strokeWidth="6" strokeLinecap="round" />
          <path d={arcGreen}  fill="none" stroke="#22c55e" strokeWidth="6" strokeLinecap="round" />
          <path d={arcCyan}   fill="none" stroke="#06b6d4" strokeWidth="6" strokeLinecap="round" />

          {/* ponteiro (mesma geometria) */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + needleLen * Math.cos(rad)}
            y2={cy - needleLen * Math.sin(rad)}
            stroke="#6C5CE7"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={4} fill="#6C5CE7" />
        </svg>

        {/* labels */}
        <div className="absolute bottom-0 left-0 text-xs text-[#AAB2C8]">{min}</div>
        <div className="absolute bottom-0 right-0 text-xs text-[#AAB2C8]">{max}</div>
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs text-[#AAB2C8]">100</div>
      </div>

      {/* valores */}
      <div className="mb-6">
        <div className={`text-6xl font-bold mb-2 ${getScoreColor(qiScore)}`} style={{ fontFamily: "Poppins, sans-serif" }}>
          {qiScore}
        </div>
        <div className="text-xl text-white mb-2">QI Estimado</div>
        <div className="text-lg text-[#AAB2C8]">{getScoreLabel(qiScore)}</div>
      </div>

      {/* percentil */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
        <p className="text-[#AAB2C8] text-lg">
          Você se saiu melhor que <span className="text-[#00D1B2] font-semibold">{percentile}%</span> das pessoas que fizeram o teste.
        </p>
      </div>
    </div>
  );
}
