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
          padding: '60px',
          position: 'relative',
        }}
      >
        {/* Particles */}
        <div
          style={{
            position: 'absolute',
            top: '15%',
            left: '10%',
            width: '8px',
            height: '8px',
            background: 'rgba(0, 209, 178, 0.6)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '25%',
            right: '15%',
            width: '10px',
            height: '10px',
            background: 'rgba(0, 209, 178, 0.5)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '30%',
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
            top: '40%',
            right: '8%',
            width: '5px',
            height: '5px',
            background: 'rgba(0, 209, 178, 0.4)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '20%',
            right: '20%',
            width: '7px',
            height: '7px',
            background: 'rgba(0, 209, 178, 0.5)',
            borderRadius: '50%',
          }}
        />

        {/* Logo Container */}
        <div
          style={{
            width: '140px',
            height: '140px',
            background: 'linear-gradient(135deg, #6C5CE7 0%, #00D1B2 100%)',
            borderRadius: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '40px',
            boxShadow: '0 20px 60px rgba(0, 209, 178, 0.3)',
          }}
        >
          <svg
            width="90"
            height="90"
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
            fontSize: '52px',
            fontWeight: 700,
            color: 'white',
            marginBottom: '20px',
            letterSpacing: '-1px',
            fontFamily: 'PoppinsBold',
          }}
        >
          QI Inovation
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: '28px',
            color: 'rgba(255, 255, 255, 0.7)',
            marginBottom: '50px',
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
            borderRadius: '20px',
            padding: '40px 60px',
            textAlign: 'center',
            marginBottom: '50px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: '72px',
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
              fontSize: '24px',
              color: 'rgba(255, 255, 255, 0.6)',
              marginTop: '10px',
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
            fontSize: '26px',
            fontWeight: 700,
            padding: '24px 70px',
            borderRadius: '50px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            boxShadow: '0 15px 50px rgba(0, 209, 178, 0.4)',
            fontFamily: 'PoppinsBold',
          }}
        >
          Fazer Teste Agora
        </div>

        {/* Disclaimer */}
        <div
          style={{
            position: 'absolute',
            bottom: '70px',
            fontSize: '11px',
            color: 'rgba(255, 255, 255, 0.35)',
            textAlign: 'center',
            maxWidth: '80%',
            lineHeight: 1.4,
            fontFamily: 'PoppinsRegular',
          }}
        >
          Este é um teste recreativo inspirado em avaliações cognitivas. Não substitui testes psicológicos padronizados. Para avaliação clínica, procure um profissional habilitado.
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: '40px',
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
      height: 1080,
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
