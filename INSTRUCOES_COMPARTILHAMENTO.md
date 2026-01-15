# Instruções para Implementar Compartilhamento de Resultado

## Objetivo
Implementar sistema de compartilhamento de resultado com Open Graph usando @vercel/og

---

## 1. Criar API route `/api/og-image/route.tsx`

- Recebe parâmetros via URL: `?qi=127&percentile=15&name=João`
- Usa `ImageResponse` do `@vercel/og`
- Retorna imagem 1200x630px
- **Visual:**
  - Fundo escuro: #0F1222
  - Gradiente roxo/verde-água: #6C5CE7 → #00D1B2 (usar em detalhes/bordas)
  - Logo "QI Inovation" com ícone de cérebro no topo
  - QI em destaque grande (ex: "127")
  - Texto "Meu QI" acima do número
  - Percentil abaixo (ex: "Top 15% da população")
  - URL do site no rodapé: qiinovation.com.br
- **Fontes:** Poppins para o número do QI, Inter para textos

---

## 2. Adicionar meta tags dinâmicas na página `/resultado/[quizId]/page.tsx`

- Criar `generateMetadata` para gerar as tags dinamicamente
- Buscar dados do resultado via API
- **Tags:**
  - `og:title` → "Meu QI é {valor}!"
  - `og:description` → "Fiz o teste no QI Inovation e estou no top {percentil}%!"
  - `og:image` → `https://seusite.com/api/og-image?qi={valor}&percentile={percentil}&name={nome}`
  - `og:url` → URL do resultado
  - `twitter:card` → "summary_large_image"

---

## 3. Implementar função `handleShare` em `/resultado/[quizId]/page.tsx`

- Já existe o botão (linha 200-202), só falta a função (linha 104)
- Usar Web Share API quando disponível (mobile)
- Fallback: abrir links diretos para Twitter/WhatsApp ou copiar URL
- **Dados disponíveis:** `results.qiEstimated`, `results.percentile`, `results.userInfo.name`, `quizId`

---

## Cores do site

| Cor | Hex | Uso |
|-----|-----|-----|
| Fundo | #0F1222 | Background principal |
| Roxo primário | #6C5CE7 | Botões, destaques |
| Verde-água accent | #00D1B2 | Destaques, gradientes |
| Texto | #FFFFFF | Texto principal |
| Texto secundário | #AAB2C8 | Texto secundário |

**Gradiente:** `linear-gradient(to right, #6C5CE7, #00D1B2)`

---

## Tecnologias

- Next.js 15 (App Router)
- TypeScript
- @vercel/og (instalar se necessário: `npm install @vercel/og`)

---

## Arquivos a modificar/criar

1. **CRIAR:** `src/app/api/og-image/route.tsx`
2. **MODIFICAR:** `src/app/resultado/[quizId]/page.tsx`
   - Adicionar `generateMetadata`
   - Implementar `handleShare`
