import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

interface EmailProps {
  userName?: string;
  qiScore?: number;
  resultUrl?: string;
}

export const ResultadoEmail = ({
  userName = "Usuário",
  qiScore = 100,
  resultUrl = "https://qiinovation.com.br",
}: EmailProps) => (
  <Html>
    <Head />
    <Preview>Seu resultado do Teste de QI Inovation está pronto!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Olá, {userName}!</Heading>
        <Text style={text}>
          Obrigado por completar o teste no QI Inovation. Seu pagamento foi confirmado e seu resultado detalhado já está disponível.
        </Text>
        <Text style={text}>
          Sua pontuação de QI estimada foi de <strong>{qiScore}</strong>.
        </Text>
        <Text style={text}>
          Para uma análise completa, incluindo seu Gráfico de Radar, pontos fortes e dicas de treino, acesse seu relatório pessoal através do link abaixo:
        </Text>
        <Button style={button} href={resultUrl}>
          Ver Meu Relatório Completo
        </Button>
        <Text style={text}>
          Atenciosamente,
          <br />
          <strong>Equipe QI Inovation</strong>
        </Text>
      </Container>
    </Body>
  </Html>
);

export default ResultadoEmail;

// --- Estilos para o E-mail ---
const main = {
  backgroundColor: "#0F1222",
  color: "#ffffff",
  fontFamily: "sans-serif",
};
const container = {
  margin: "0 auto",
  padding: "40px",
  width: "580px",
  backgroundColor: "rgba(255, 255, 255, 0.05)",
  borderRadius: "16px",
  border: "1px solid rgba(255, 255, 255, 0.1)",
};
const h1 = {
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: "bold",
  lineHeight: "1.5",
  margin: "0 0 24px",
};
const text = {
  color: "#AAB2C8",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "16px 0",
};

// --- MUDANÇA AQUI ---
const button = {
  backgroundColor: "#6C5CE7", // Cor sólida roxa da sua marca
  color: "#ffffff",
  padding: "14px 28px",
  textDecoration: "none",
  borderRadius: "8px",
  display: "inline-block",
  fontWeight: "bold",
  fontSize: "16px",
};