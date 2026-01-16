# Pendências de Segurança

Este arquivo lista melhorias de segurança identificadas que ainda não foram implementadas.

---

## 1. Cálculo do QI feito no cliente (CRÍTICO)

**Arquivo:** `src/app/quiz/page.tsx` (linhas 70-108)

**Problema:**
O cálculo do score, QI estimado e pontuação por categoria é feito no navegador do usuário antes de enviar para a API. Um usuário mal-intencionado pode:
- Abrir o DevTools (F12)
- Modificar o JavaScript
- Enviar qualquer valor de QI que quiser

**Código atual:**
```javascript
// handleFinishQuiz - linhas 72-103
for (let i = 0; i < quizState.answers.length; i++) {
  // ... cálculo no cliente
}
const qiScore = calculateQI(correctAnswers);
const percentile = getPercentile(correctAnswers);
const categoryScores = getCategoryScores(quizState.answers, questions);
```

**Solução recomendada:**
1. Enviar apenas `answers` e `questionIds` para o backend
2. Mover as funções `calculateQI`, `getPercentile`, `getCategoryScores` para o servidor
3. Calcular tudo em `/api/save-result` antes de salvar no banco

**Impacto:** Alto - permite fraude nos resultados

---

## 2. ID do quiz é previsível (CRÍTICO)

**Arquivo:** `src/app/quiz/page.tsx` (linha 90)

**Problema:**
O ID do quiz é gerado usando `Date.now()`, que retorna o timestamp em milissegundos. Isso significa:
- IDs são sequenciais e previsíveis
- Um atacante pode tentar acessar `/resultado/1736000000000`, `/resultado/1736000000001`, etc.
- Facilita enumeração de resultados de outros usuários

**Código atual:**
```javascript
const results = {
  id: Date.now().toString(),
  // ...
};
```

**Solução recomendada:**
```javascript
// Opção 1: UUID nativo (navegadores modernos)
const results = {
  id: crypto.randomUUID(),
  // ...
};

// Opção 2: Gerar no backend
// Chamar API que retorna UUID gerado pelo servidor
```

**Impacto:** Alto - permite acesso não autorizado a dados de outros usuários

---

## Checklist de implementação

- [ ] Mover cálculo de QI para o backend
- [ ] Trocar `Date.now()` por UUID
- [ ] Testar que resultados antigos ainda funcionam
- [ ] Verificar se há outros lugares usando ID previsível

---

*Gerado em: Janeiro 2026*
