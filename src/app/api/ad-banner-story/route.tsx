import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

const poppinsBold = fetch(
  'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Bold.ttf'
).then((res) => res.arrayBuffer());

const poppinsExtraBold = fetch(
  'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-ExtraBold.ttf'
).then((res) => res.arrayBuffer());

const poppinsRegular = fetch(
  'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Regular.ttf'
).then((res) => res.arrayBuffer());

export async function GET() {
  const [poppinsBoldData, poppinsExtraBoldData, poppinsRegularData] = await Promise.all([
    poppinsBold,
    poppinsExtraBold,
    poppinsRegular,
  ]);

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
          background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #0d1f3c 100%)',
          padding: '80px 60px',
          position: 'relative',
        }}
      >
        {/* Particles */}
        <div
          style={{
            position: 'absolute',
            top: '10%',
            left: '10%',
            width: '10px',
            height: '10px',
            background: 'rgba(0, 209, 178, 0.6)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '15%',
            right: '12%',
            width: '12px',
            height: '12px',
            background: 'rgba(0, 209, 178, 0.5)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '35%',
            left: '6%',
            width: '8px',
            height: '8px',
            background: 'rgba(108, 92, 231, 0.5)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '35%',
            right: '8%',
            width: '6px',
            height: '6px',
            background: 'rgba(0, 209, 178, 0.4)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '20%',
            left: '15%',
            width: '9px',
            height: '9px',
            background: 'rgba(0, 209, 178, 0.5)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '25%',
            right: '18%',
            width: '7px',
            height: '7px',
            background: 'rgba(108, 92, 231, 0.4)',
            borderRadius: '50%',
          }}
        />

        {/* Logo Container */}
        <div
          style={{
            width: '160px',
            height: '160px',
            background: 'linear-gradient(135deg, #6C5CE7 0%, #00D1B2 100%)',
            borderRadius: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '50px',
            boxShadow: '0 25px 70px rgba(0, 209, 178, 0.35)',
          }}
        >
          <svg
            width="100"
            height="100"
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

        {/* Brand Name */}
        <div
          style={{
            fontSize: '56px',
            fontWeight: 700,
            color: 'white',
            marginBottom: '24px',
            letterSpacing: '-1px',
            fontFamily: 'PoppinsBold',
          }}
        >
          QI Inovation
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: '30px',
            color: 'rgba(255, 255, 255, 0.7)',
            marginBottom: '70px',
            textAlign: 'center',
            fontFamily: 'PoppinsRegular',
          }}
        >
          Descubra o poder da sua mente
        </div>

        {/* Highlight Box */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(108, 92, 231, 0.2) 0%, rgba(0, 209, 178, 0.2) 100%)',
            border: '2px solid rgba(0, 209, 178, 0.3)',
            borderRadius: '28px',
            padding: '50px 70px',
            textAlign: 'center',
            marginBottom: '70px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: '82px',
              fontWeight: 800,
              lineHeight: 1.1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              fontFamily: 'PoppinsExtraBold',
              background: 'linear-gradient(135deg, #6C5CE7 0%, #00D1B2 100%)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            <span>DESCUBRA</span>
            <span>SEU QI</span>
          </div>
          <div
            style={{
              fontSize: '26px',
              color: 'rgba(255, 255, 255, 0.6)',
              marginTop: '16px',
              fontFamily: 'PoppinsRegular',
            }}
          >
            Teste cognitivo com resultado recreativo
          </div>
        </div>

        {/* CTA Button */}
        <div
          style={{
            background: 'linear-gradient(135deg, #6C5CE7 0%, #00D1B2 100%)',
            color: 'white',
            fontSize: '28px',
            fontWeight: 700,
            padding: '28px 80px',
            borderRadius: '50px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            boxShadow: '0 20px 60px rgba(0, 209, 178, 0.45)',
            fontFamily: 'PoppinsBold',
          }}
        >
          Fazer Teste Agora
        </div>

        {/* Swipe indicator */}
        <div
          style={{
            position: 'absolute',
            bottom: '140px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </svg>
          <div
            style={{
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.5)',
              marginTop: '8px',
              fontFamily: 'PoppinsRegular',
            }}
          >
            Arraste para cima
          </div>
        </div>

        {/* Disclaimer */}
        <div
          style={{
            position: 'absolute',
            bottom: '80px',
            fontSize: '12px',
            color: 'rgba(255, 255, 255, 0.35)',
            textAlign: 'center',
            maxWidth: '85%',
            lineHeight: 1.4,
            fontFamily: 'PoppinsRegular',
          }}
        >
          Este é um teste recreativo. Não substitui avaliação psicológica profissional.
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: '45px',
            fontSize: '18px',
            color: 'rgba(255, 255, 255, 0.4)',
            fontFamily: 'PoppinsRegular',
          }}
        >
          qiinovation.com.br
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: [
        {
          name: 'PoppinsBold',
          data: poppinsBoldData,
          style: 'normal',
          weight: 700,
        },
        {
          name: 'PoppinsExtraBold',
          data: poppinsExtraBoldData,
          style: 'normal',
          weight: 800,
        },
        {
          name: 'PoppinsRegular',
          data: poppinsRegularData,
          style: 'normal',
          weight: 400,
        },
      ],
    }
  );
}
