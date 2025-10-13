import { Body, Button, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import * as React from "react";

interface EmailProps {
  accessUrl?: string;
}

export const AcessoResultadosEmail = ({
  accessUrl = "https://qiinovation.com.br/meus-resultados",
}: EmailProps) => (
  <Html>
    <Head />
    <Preview>Seu link de acesso aos resultados do QI Inovation</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Seu Link de Acesso</Heading>
        <Text style={text}>
          Olá! Recebemos uma solicitação para acessar seus resultados no QI Inovation.
        </Text>
        <Text style={text}>
          Clique no botão abaixo para ver seu histórico. Este link é seguro e expira em 15 minutos.
        </Text>
        <Button style={button} href={accessUrl}>
          Acessar Meus Resultados
        </Button>
        <Text style={text}>
          Se você não solicitou este acesso, pode ignorar este e-mail com segurança.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default AcessoResultadosEmail;

// --- Estilos para o E-mail ---
const main = { backgroundColor: "#0F1222", color: "#ffffff", fontFamily: "sans-serif" };
const container = { margin: "0 auto", padding: "40px", width: "580px", backgroundColor: "rgba(255, 255, 255, 0.05)", borderRadius: "16px", border: "1px solid rgba(255, 255, 255, 0.1)" };
const h1 = { color: "#ffffff", fontSize: "24px", fontWeight: "bold", lineHeight: "1.5", margin: "0 0 24px" };
const text = { color: "#AAB2C8", fontSize: "16px", lineHeight: "26px", margin: "16px 0" };
const button = { backgroundColor: "#6C5CE7", color: "#ffffff", padding: "14px 28px", textDecoration: "none", borderRadius: "8px", display: "inline-block", fontWeight: "bold", fontSize: "16px" };