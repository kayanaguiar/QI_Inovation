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
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #0d1f3c 100%)',
          padding: '40px 60px',
          position: 'relative',
        }}
      >
        {/* Particles */}
        <div
          style={{
            position: 'absolute',
            top: '15%',
            left: '5%',
            width: '8px',
            height: '8px',
            background: 'rgba(0, 209, 178, 0.6)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '20%',
            right: '10%',
            width: '10px',
            height: '10px',
            background: 'rgba(0, 209, 178, 0.5)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '25%',
            left: '8%',
            width: '6px',
            height: '6px',
            background: 'rgba(0, 209, 178, 0.5)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '30%',
            right: '5%',
            width: '5px',
            height: '5px',
            background: 'rgba(0, 209, 178, 0.4)',
            borderRadius: '50%',
          }}
        />

        {/* Left Side - Logo and Brand */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginRight: '60px',
          }}
        >
          {/* Logo Container */}
          <div
            style={{
              width: '100px',
              height: '100px',
              background: 'linear-gradient(135deg, #6C5CE7 0%, #00D1B2 100%)',
              borderRadius: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
              boxShadow: '0 15px 40px rgba(0, 209, 178, 0.3)',
            }}
          >
            <svg
              width="60"
              height="60"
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
              fontSize: '32px',
              fontWeight: 700,
              color: 'white',
              fontFamily: 'PoppinsBold',
              letterSpacing: '-0.5px',
            }}
          >
            QI Inovation
          </div>
        </div>

        {/* Center - Main Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flex: 1,
          }}
        >
          {/* Highlight Text */}
          <div
            style={{
              fontSize: '64px',
              fontWeight: 800,
              lineHeight: 1,
              display: 'flex',
              fontFamily: 'PoppinsExtraBold',
              background: 'linear-gradient(135deg, #6C5CE7 0%, #00D1B2 100%)',
              backgroundClip: 'text',
              color: 'transparent',
              marginBottom: '12px',
            }}
          >
            DESCUBRA SEU QI
          </div>

          {/* Tagline */}
          <div
            style={{
              fontSize: '22px',
              color: 'rgba(255, 255, 255, 0.7)',
              marginBottom: '30px',
              fontFamily: 'PoppinsRegular',
            }}
          >
            Descubra o poder da sua mente
          </div>

          {/* CTA Button */}
          <div
            style={{
              background: 'linear-gradient(135deg, #6C5CE7 0%, #00D1B2 100%)',
              color: 'white',
              fontSize: '20px',
              fontWeight: 700,
              padding: '18px 50px',
              borderRadius: '50px',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              boxShadow: '0 15px 40px rgba(0, 209, 178, 0.4)',
              fontFamily: 'PoppinsBold',
            }}
          >
            Fazer Teste Agora
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '40px',
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.4)',
            fontFamily: 'PoppinsRegular',
          }}
        >
          qiinovation.com.br
        </div>

        {/* Disclaimer */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '40px',
            fontSize: '9px',
            color: 'rgba(255, 255, 255, 0.3)',
            maxWidth: '400px',
            fontFamily: 'PoppinsRegular',
          }}
        >
          Teste recreativo. Não substitui avaliação profissional.
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 628,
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
