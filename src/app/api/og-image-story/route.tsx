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

  // Geometria do velocímetro (maior)
  const min = 55;
  const max = 145;
  const cx = 200;
  const cy = 180;
  const r = 150;
  const BREAK1 = 85;
  const BREAK2 = 115;

  // Calcular paths dos arcos
  const arcBg = arcPath(cx, cy, r, qiToAngle(min), qiToAngle(max));
  const arcOrange = arcPath(cx, cy, r, qiToAngle(min), qiToAngle(BREAK1));
  const arcGreen = arcPath(cx, cy, r, qiToAngle(BREAK1), qiToAngle(BREAK2));
  const arcCyan = arcPath(cx, cy, r, qiToAngle(BREAK2), qiToAngle(max));

  // Calcular posição do ponteiro
  const needleAngle = qiToAngle(qi);
  const [needleX, needleY] = polar(cx, cy, 110, needleAngle);

  // Cor do QI baseada no valor
  const getQiColor = (score: number) => {
    if (score >= 115) return '#06b6d4';
    if (score >= 85) return '#22c55e';
    return '#f97316';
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
          justifyContent: 'space-between',
          backgroundColor: '#0F1222',
          padding: '80px 40px',
          position: 'relative',
        }}
      >
        {/* Gradiente de fundo */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 50% 30%, rgba(108, 92, 231, 0.2) 0%, transparent 50%), radial-gradient(circle at 50% 70%, rgba(0, 209, 178, 0.2) 0%, transparent 50%)',
          }}
        />

        {/* Barra gradiente no topo */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '8px',
            background: 'linear-gradient(to right, #6C5CE7, #00D1B2)',
          }}
        />

        {/* Logo */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '80px',
              height: '80px',
              borderRadius: '20px',
              background: 'linear-gradient(to right, #6C5CE7, #00D1B2)',
            }}
          >
            <svg
              width="44"
              height="44"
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
              fontSize: '52px',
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
            fontSize: '36px',
            color: '#AAB2C8',
            margin: 0,
          }}
        >
          {name} completou o teste!
        </p>

        {/* Container central com velocímetro e QI */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '40px',
          }}
        >
          {/* Velocímetro */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg width="400" height="200" viewBox="0 0 400 200">
              <path
                d={arcBg}
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d={arcOrange}
                fill="none"
                stroke="#f97316"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d={arcGreen}
                fill="none"
                stroke="#22c55e"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d={arcCyan}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <line
                x1={cx}
                y1={cy}
                x2={needleX}
                y2={needleY}
                stroke="#6C5CE7"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx={cx} cy={cy} r="10" fill="#6C5CE7" />
            </svg>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                width: '380px',
                marginTop: '12px',
              }}
            >
              <span style={{ fontSize: '32px', color: '#AAB2C8' }}>55</span>
              <span style={{ fontSize: '32px', color: '#AAB2C8' }}>100</span>
              <span style={{ fontSize: '32px', color: '#AAB2C8' }}>145</span>
            </div>
          </div>

          {/* QI grande */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <p
              style={{
                fontSize: '40px',
                color: '#AAB2C8',
                margin: '0 0 12px 0',
                textTransform: 'uppercase',
                letterSpacing: '8px',
              }}
            >
              Meu QI
            </p>
            <span
              style={{
                fontSize: '240px',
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
                fontSize: '40px',
                color: 'white',
                margin: '20px 0 0 0',
              }}
            >
              QI Estimado
            </p>
          </div>
        </div>

        {/* Mensagem de percentil */}
        <div
          style={{
            display: 'flex',
            padding: '32px 56px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '28px',
          }}
        >
          <p
            style={{
              display: 'flex',
              fontSize: '42px',
              color: '#AAB2C8',
              margin: 0,
              gap: '12px',
            }}
          >
            <span>Me saí melhor que</span>
            <span style={{ color: '#00D1B2', fontWeight: 600 }}>{percentile}%</span>
            <span>das pessoas!</span>
          </p>
        </div>

        {/* CTA e URL */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
          }}
        >
          <p
            style={{
              fontSize: '44px',
              color: 'white',
              fontWeight: 600,
              margin: 0,
            }}
          >
            Faça o teste você também!
          </p>
          <p
            style={{
              fontSize: '40px',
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
            height: '8px',
            background: 'linear-gradient(to right, #6C5CE7, #00D1B2)',
          }}
        />
      </div>
    ),
    {
      width: 1080,
      height: 1920,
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
