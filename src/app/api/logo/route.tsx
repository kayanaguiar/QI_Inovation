import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

// Carregar fonte Poppins
const poppinsBold = fetch(
  'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Bold.ttf'
).then((res) => res.arrayBuffer());

export async function GET() {
  const poppinsBoldData = await poppinsBold;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0F1222',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
        >
          {/* Ícone */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100px',
              height: '100px',
              borderRadius: '24px',
              background: 'linear-gradient(to right, #6C5CE7, #00D1B2)',
            }}
          >
            <svg
              width="56"
              height="56"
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

          {/* Texto */}
          <span
            style={{
              fontSize: '64px',
              fontWeight: 700,
              color: 'white',
              fontFamily: 'Poppins',
            }}
          >
            QI Inovation
          </span>
        </div>
      </div>
    ),
    {
      width: 800,
      height: 200,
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
