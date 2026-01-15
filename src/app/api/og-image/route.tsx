import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

// Carregar fonte Poppins em formato TTF
const poppinsBold = fetch(
  'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Bold.ttf'
).then((res) => res.arrayBuffer());

// Função para calcular posição no arco
function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  const x = cx + r * Math.cos(rad);
  const y = cy - r * Math.sin(rad);
  return [x, y];
}

// Função para converter QI em ângulo (55-145 -> 180-0)
function qiToAngle(qi: number) {
  const min = 55;
  const max = 145;
  const norm = Math.max(0, Math.min(1, (qi - min) / (max - min)));
  return 180 - norm * 180;
}

// Função para gerar path de arco SVG
function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const largeArc = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1}`;
}

export async function GET(request: NextRequest) {
  const poppinsBoldData = await poppinsBold;

  const { searchParams } = new URL(request.url);

  const qi = parseInt(searchParams.get('qi') || '100');
  const percentile = searchParams.get('percentile') || '50';
  const name = searchParams.get('name') || 'Participante';

  // Geometria do velocímetro (mesma do componente)
  const min = 55;
  const max = 145;
  const cx = 100;
  const cy = 90;
  const r = 70;
  const BREAK1 = 85;
  const BREAK2 = 115;

  // Calcular paths dos arcos
  const arcBg = arcPath(cx, cy, r, qiToAngle(min), qiToAngle(max));
  const arcOrange = arcPath(cx, cy, r, qiToAngle(min), qiToAngle(BREAK1));
  const arcGreen = arcPath(cx, cy, r, qiToAngle(BREAK1), qiToAngle(BREAK2));
  const arcCyan = arcPath(cx, cy, r, qiToAngle(BREAK2), qiToAngle(max));

  // Calcular posição do ponteiro
  const needleAngle = qiToAngle(qi);
  const [needleX, needleY] = polar(cx, cy, 50, needleAngle);

  // Cor do QI baseada no valor
  const getQiColor = (score: number) => {
    if (score >= 115) return '#06b6d4'; // ciano
    if (score >= 85) return '#22c55e';  // verde
    return '#f97316'; // laranja
  };

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0F1222',
          position: 'relative',
        }}
      >
        {/* Gradiente de fundo sutil */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 30% 20%, rgba(108, 92, 231, 0.15) 0%, transparent 50%), radial-gradient(circle at 70% 80%, rgba(0, 209, 178, 0.15) 0%, transparent 50%)',
          }}
        />

        {/* Barra gradiente no topo */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '6px',
            background: 'linear-gradient(to right, #6C5CE7, #00D1B2)',
          }}
        />

        {/* Logo */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'linear-gradient(to right, #6C5CE7, #00D1B2)',
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
              <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
              <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
              <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" />
              <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" />
              <path d="M3.477 10.896a4 4 0 0 1 .585-.396" />
              <path d="M19.938 10.5a4 4 0 0 1 .585.396" />
              <path d="M6 18a4 4 0 0 1-1.967-.516" />
              <path d="M19.967 17.484A4 4 0 0 1 18 18" />
            </svg>
          </div>
          <span
            style={{
              fontSize: '32px',
              fontWeight: 700,
              color: 'white',
              fontFamily: 'Poppins',
            }}
          >
            QI Inovation
          </span>
        </div>

        {/* Nome do participante */}
        <p
          style={{
            fontSize: '22px',
            color: '#AAB2C8',
            margin: '0 0 24px 0',
          }}
        >
          {name} completou o teste!
        </p>

        {/* Container principal com velocímetro e QI */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '60px',
          }}
        >
          {/* Velocímetro SVG */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            <svg
              width="240"
              height="120"
              viewBox="0 0 200 100"
            >
              {/* Trilho de fundo */}
              <path
                d={arcBg}
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Segmento laranja (55-85) */}
              <path
                d={arcOrange}
                fill="none"
                stroke="#f97316"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Segmento verde (85-115) */}
              <path
                d={arcGreen}
                fill="none"
                stroke="#22c55e"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Segmento ciano (115-145) */}
              <path
                d={arcCyan}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Ponteiro */}
              <line
                x1={cx}
                y1={cy}
                x2={needleX}
                y2={needleY}
                stroke="#6C5CE7"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Centro do ponteiro */}
              <circle cx={cx} cy={cy} r="6" fill="#6C5CE7" />
            </svg>
            {/* Labels fora do SVG */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                width: '240px',
                marginTop: '4px',
              }}
            >
              <span style={{ fontSize: '14px', color: '#AAB2C8' }}>55</span>
              <span style={{ fontSize: '14px', color: '#AAB2C8' }}>100</span>
              <span style={{ fontSize: '14px', color: '#AAB2C8' }}>145</span>
            </div>
          </div>

          {/* QI e informações */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <p
              style={{
                fontSize: '18px',
                color: '#AAB2C8',
                margin: '0 0 4px 0',
                textTransform: 'uppercase',
                letterSpacing: '3px',
              }}
            >
              Meu QI
            </p>
            <span
              style={{
                fontSize: '100px',
                fontWeight: 700,
                color: getQiColor(qi),
                lineHeight: 1,
                fontFamily: 'Poppins',
              }}
            >
              {qi}
            </span>
            <p
              style={{
                fontSize: '18px',
                color: 'white',
                margin: '8px 0 0 0',
              }}
            >
              QI Estimado
            </p>
          </div>
        </div>

        {/* Mensagem de percentil em primeira pessoa */}
        <div
          style={{
            display: 'flex',
            marginTop: '32px',
            padding: '16px 32px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
          }}
        >
          <p
            style={{
              display: 'flex',
              fontSize: '20px',
              color: '#AAB2C8',
              margin: 0,
              gap: '6px',
            }}
          >
            <span>Me saí melhor que</span>
            <span style={{ color: '#00D1B2', fontWeight: 600 }}>{percentile}%</span>
            <span>das pessoas que fizeram o teste.</span>
          </p>
        </div>

        {/* CTA e URL no rodapé */}
        <div
          style={{
            position: 'absolute',
            bottom: '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <p
            style={{
              fontSize: '20px',
              color: 'white',
              fontWeight: 600,
              margin: 0,
            }}
          >
            Faça o teste você também!
          </p>
          <p
            style={{
              fontSize: '18px',
              color: '#00D1B2',
              margin: 0,
            }}
          >
            qiinovation.com.br
          </p>
        </div>

        {/* Barra gradiente no rodapé */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '6px',
            background: 'linear-gradient(to right, #6C5CE7, #00D1B2)',
          }}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Poppins',
          data: poppinsBoldData,
          style: 'normal',
          weight: 700,
        },
      ],
    }
  );
}
