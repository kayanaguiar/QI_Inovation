import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Text,
  Link,
} from "@react-email/components";
import * as React from "react";

interface EmailProps {
  userName?: string;
  qiScore?: number;
  resultUrl?: string;
  highlightArea?: string;
}

export const ResultadoEmail = ({
  userName = "Usuário",
  qiScore = 100,
  resultUrl = "https://qiinovation.com.br",
  highlightArea,
}: EmailProps) => (
  <Html>
    <Head />
    <Preview>{`${userName}, seu resultado do Teste de QI está pronto!`}</Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Logo */}
        <table width="100%" cellPadding="0" cellSpacing="0" style={{ marginBottom: "32px" }}>
          <tr>
            <td align="center">
              <table cellPadding="0" cellSpacing="0">
                <tr>
                  <td>
                    <Img
                      src="https://qiinovation.com.br/brain-icon.png"
                      width="44"
                      height="44"
                      alt="QI Inovation"
                      style={{ display: "block", borderRadius: "12px" }}
                    />
                  </td>
                  <td style={{ paddingLeft: "12px" }}>
                    <Text style={logoText}>QI Inovation</Text>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <Heading style={h1}>Olá, {userName}!</Heading>

        <Text style={text}>
          Seu pagamento foi confirmado e seu resultado do Teste de QI já está disponível.
        </Text>

        {/* Card de QI */}
        <table width="100%" cellPadding="0" cellSpacing="0" style={{ marginBottom: "24px" }}>
          <tr>
            <td align="center">
              <table cellPadding="0" cellSpacing="0" style={scoreCard}>
                <tr>
                  <td align="center" style={{ padding: "28px 56px" }}>
                    <Text style={scoreLabel}>Seu QI Estimado</Text>
                    <Text style={scoreValue}>{qiScore}</Text>
                    {highlightArea && (
                      <Text style={highlightText}>Destaque: {highlightArea}</Text>
                    )}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <Text style={text}>
          Acesse seu relatório completo para ver o gráfico de radar, análise detalhada e dicas personalizadas.
        </Text>

        {/* Botão */}
        <table width="100%" cellPadding="0" cellSpacing="0" style={{ marginBottom: "32px" }}>
          <tr>
            <td align="center">
              <Button style={button} href={resultUrl}>
                Ver Meu Resultado Completo
              </Button>
            </td>
          </tr>
        </table>

        {/* Footer */}
        <table width="100%" cellPadding="0" cellSpacing="0" style={footer}>
          <tr>
            <td align="center">
              <Text style={footerText}>
                Dúvidas? <Link href="https://qiinovation.com.br/contato" style={link}>Entre em contato</Link>
              </Text>
              <Text style={footerSmall}>
                © {new Date().getFullYear()} QI Inovation. Todos os direitos reservados.
              </Text>
            </td>
          </tr>
        </table>
      </Container>
    </Body>
  </Html>
);

export default ResultadoEmail;

// --- Estilos (fundo claro) ---
const main = {
  backgroundColor: "#f4f4f7",
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  padding: "40px 20px",
};

const container = {
  margin: "0 auto",
  padding: "40px",
  maxWidth: "500px",
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
};

const logoText = {
  fontSize: "20px",
  fontWeight: "700" as const,
  color: "#1a1a2e",
  margin: "0",
};

const h1 = {
  color: "#1a1a2e",
  fontSize: "26px",
  fontWeight: "bold" as const,
  textAlign: "center" as const,
  margin: "0 0 16px",
};

const text = {
  color: "#555555",
  fontSize: "16px",
  lineHeight: "26px",
  textAlign: "center" as const,
  margin: "0 0 24px",
};

const scoreCard = {
  backgroundColor: "#6C5CE7",
  borderRadius: "16px",
};

const scoreLabel = {
  color: "rgba(255, 255, 255, 0.85)",
  fontSize: "14px",
  margin: "0 0 8px",
};

const scoreValue = {
  color: "#ffffff",
  fontSize: "56px",
  fontWeight: "bold" as const,
  margin: "0",
  lineHeight: "1",
};

const highlightText = {
  color: "#00D1B2",
  fontSize: "14px",
  fontWeight: "600" as const,
  backgroundColor: "rgba(255, 255, 255, 0.15)",
  padding: "6px 12px",
  borderRadius: "20px",
  margin: "16px 0 0",
  display: "inline-block" as const,
};

const button = {
  backgroundColor: "#00D1B2",
  color: "#ffffff",
  padding: "16px 32px",
  textDecoration: "none",
  borderRadius: "12px",
  fontWeight: "600" as const,
  fontSize: "16px",
};

const footer = {
  borderTop: "1px solid #eeeeee",
  paddingTop: "24px",
  marginTop: "8px",
};

const footerText = {
  color: "#888888",
  fontSize: "14px",
  textAlign: "center" as const,
  margin: "0 0 8px",
};

const footerSmall = {
  color: "#aaaaaa",
  fontSize: "12px",
  textAlign: "center" as const,
  margin: "0",
};

const link = {
  color: "#6C5CE7",
  textDecoration: "none",
};