# Projeto Patas Seguras — Documentacao Completa

## Visao Geral

Projeto de conscientizacao sobre protecao animal. Nao faz resgate de animais.
Foco em educacao, divulgacao de direitos animais e arrecadacao de doacoes para manter o projeto ativo.

- **Site**: https://www.projeto-patas-seguras.online
- **Instagram**: https://www.instagram.com/projetopatasseguras/
- **Repositorio**: https://github.com/andresystembr/projeto (branch: main1)
- **Hospedagem**: Vercel (deploy automatico ao fazer push na main1, ~1 min)

---

## Stack Tecnica

| Componente | Tecnologia |
|---|---|
| Frontend | HTML/CSS/JS puro (single-page + paginas de guia) |
| Backend | Vercel Serverless Function (Node.js) |
| Pagamentos | Stripe (Pix + Cartao + Assinatura mensal) |
| Fonte | Inter (Google Fonts) |
| Hospedagem | Vercel |
| Dominio | projeto-patas-seguras.online |
| Instagram | Windsor.ai (API para postagem automatizada) |
| Renderizacao de imagens | Playwright (HTML → JPG) |

---

## Paleta de Cores

```css
:root {
  --teal: #2B5B59;        /* principal — nav, titulos, botoes Pix */
  --teal-dark: #1a3a38;   /* footer, gradientes escuros */
  --teal-light: #3a7a77;  /* hover, gradientes claros */
  --orange: #E58B3F;      /* CTA, botao cartao, destaques */
  --orange-light: #F0A964;/* hover do orange */
  --orange-dark: #D47A2E; /* variacao escura */
  --sage: #B8D4B0;        /* verde suave */
  --sage-light: #E6F0E2;  /* fundo de cards ativos */
  --cream: #F8F6F1;       /* fundo geral do site */
  --white: #fff;          /* cards */
  --text: #1a1a1a;        /* texto principal */
  --text-light: #555;     /* texto secundario */
  --text-muted: #888;     /* texto terciario */
}
```

**Regra geral**: teal para elementos primarios, orange para CTAs e acentos, cream como fundo, sage para estados ativos/selecionados.

---

## Tipografia

- **Fonte**: Inter (Google Fonts)
- **Fallback**: system-ui, sans-serif
- **Pesos usados**: 400 (normal), 600 (semi), 700 (bold), 800 (extra-bold), 900 (black)
- **Tamanhos**:
  - h1: clamp(28px, 4vw, 38px) no index, clamp(28px, 5vw, 42px) nos guias
  - h2: 24px
  - h3: 19-20px
  - Body: 16px
  - Labels/small: 12-14px
- **line-height**: 1.6 (index), 1.7 (guias)

---

## Estrutura de Arquivos

```
projeto/
├── index.html                    # Pagina principal (doacao + info)
├── api/
│   └── create-preference.js      # Serverless function Stripe
├── guia/
│   ├── como-denunciar-maus-tratos-animais.html
│   ├── como-adotar-cachorro.html
│   ├── animal-abandonado-o-que-fazer.html
│   └── lei-sansao.html
├── stories/                      # Conteudo Instagram (HTML fonte + JPG renderizado)
│   ├── story{N}-{nome}.html/jpg  # Stories 1080x1920
│   └── post{N}-{nome}.html/jpg   # Posts de feed 1080x1080
├── sitemap.xml
├── robots.txt
├── banner.jpg
├── cartilha-patas-seguras.pdf
├── vercel.json
├── .env.local                    # STRIPE_SECRET_KEY (nunca commitar)
└── package.json
```

---

## Pagina Principal (index.html)

### Layout (desktop: 2 colunas / mobile: 1 coluna)

```
┌─────────────────────────────────────┐
│  NAV (fixed) — Logo + Links + Doar │
├─────────────────────────────────────┤
│  BANNER (imagem banner.jpg)         │
├───────────────────┬─────────────────┤
│  CONTEUDO         │  CARD DOACAO    │
│  - Titulo         │  (sticky)       │
│  - Descricao      │  - Valores      │
│  - Stats (2x2)    │  - Frequencia   │
│  - About cards    │  - Pagamento    │
│  - Canais denuncia│  - Botao CTA    │
│  - Guias          │                 │
│  - PDF download   │                 │
├───────────────────┴─────────────────┤
│  FOOTER                            │
└─────────────────────────────────────┘
```

### Responsividade
- **> 900px**: 2 colunas (grid: 1fr 420px), card sticky
- **< 900px**: 1 coluna, card static
- **< 768px**: nav links viram menu hamburger
- **< 480px**: grid de valores 2 colunas, form-row 1 coluna

### Nav
- Fundo: rgba(43,91,89,0.97) + backdrop-filter blur(12px)
- Altura: 64px
- Logo SVG (pata com coracao) + "Patas Seguras"
- Links: Sobre, Denuncie, Instagram
- CTA: "Doar" (orange, border-radius 10px)
- Mobile: hamburger menu (3 barras)

### Card de Doacao (fluxo)
1. **Titulo**: "Escolha quanto contribuir"
2. **Valores** (grid 2x2): R$ 9,90 / R$ 29,90 / R$ 49,90 (default) / R$ 69,90
3. **"+ Quero contribuir com mais"** → R$ 109,90 / R$ 299,90
4. **Input customizado**: "Ou digite outro valor (R$)"
5. **Frequencia** (toggle pill): "Doar uma vez" | "Todo mes [Popular]"
6. **Display**: "Valor selecionado R$ 49,90" ou "Apoio mensal R$ 49,90/mes"
7. **Metodo** (tabs): Pix | Cartao (Pix escondido no modo mensal)
8. **Botao CTA**: "Gerar Pix" / "Pagar com Cartao" / "Assinar R$ XX/mes"
9. **Resultado Pix**: QR Code + codigo copia-cola + botao WhatsApp compartilhar

### Botao WhatsApp Flutuante
- Posicao: fixed, bottom 24px, right 24px
- Background: #25D366
- Tamanho: 60x60px, border-radius 50%
- Link: wa.me/?text= com mensagem pre-preenchida

---

## Sistema de Pagamento (Stripe)

### Arquivo: api/create-preference.js

**Vercel Serverless Function** que se comunica direto com a API do Stripe via HTTPS (sem SDK).

### Variavel de ambiente
- `STRIPE_SECRET_KEY` — configurada no Vercel, nunca no codigo

### Endpoints usados

| Metodo | Rota Stripe | Uso |
|---|---|---|
| POST | /v1/payment_intents | Pix (pagamento unico) |
| POST | /v1/checkout/sessions | Cartao unico (mode: payment) |
| POST | /v1/checkout/sessions | Cartao mensal (mode: subscription) |

### Fluxo Pix
1. Frontend envia `{ amount, method: 'pix' }`
2. Backend cria PaymentIntent com `payment_method_data: { type: 'pix' }` + `confirm: true`
3. Retorna `qr_data` (codigo copia-cola) e `qr_image` (URL da imagem QR)
4. Frontend exibe QR Code + campo para copiar

### Fluxo Cartao (unico)
1. Frontend envia `{ amount, method: 'card' }`
2. Backend cria Checkout Session com `mode: 'payment'`
3. Retorna URL do Stripe Checkout
4. Frontend redireciona para o Stripe

### Fluxo Cartao (mensal/recorrente)
1. Frontend envia `{ amount, method: 'card', recurring: true }`
2. Backend cria Checkout Session com `mode: 'subscription'`
3. price_data inclui `recurring: { interval: 'month' }`
4. Frontend redireciona para o Stripe

### Retorno
- Sucesso: `?status=approved` → alert de agradecimento
- Cancelamento: `?status=rejected` → alert informando

---

## Paginas de Guia (SEO)

### Template padrao

Todas seguem a mesma estrutura:

```html
<nav>  Logo + "Apoiar o Projeto" (link para /#doar)
<article>
  <breadcrumb>  Projeto Patas Seguras > Guia
  <h1>          Titulo principal (keyword no titulo)
  <p.lead>      Resumo do conteudo
  <h2/h3>       Secoes do conteudo
  <cards>       Informacoes destacadas
  <cta-box>     CTA com gradiente teal → "Doe via Pix ou Cartao"
</article>
<wpp-fab>       Botao WhatsApp flutuante (mensagem especifica por pagina)
<footer>
```

### Paginas existentes

| Arquivo | Keyword principal | FAQs |
|---|---|---|
| como-denunciar-maus-tratos-animais.html | "como denunciar maus-tratos animais" | 4 |
| como-adotar-cachorro.html | "como adotar cachorro", "adotar gato" | 4 |
| animal-abandonado-o-que-fazer.html | "animal abandonado o que fazer" | 4 |
| lei-sansao.html | "lei sansao", "lei 14064" | 4 |

### SEO em cada pagina
- `<title>` com keyword + "Guia Completo 2026"
- `<meta description>` com keyword natural
- Open Graph: og:title, og:description, og:type (article), og:url
- `<link rel="canonical">`
- JSON-LD Article (headline, author, publisher, dates)
- JSON-LD FAQPage (4 perguntas por pagina)

### Sitemap (sitemap.xml)
- Lista todas as paginas com lastmod e priority
- Referenciado no robots.txt

### Robots.txt
- User-agent: * / Allow: /
- Sitemap: URL completa do sitemap.xml

---

## Conteudo Instagram

### Formato de Stories
- **Dimensao**: 1080 x 1920 px
- **Formato de saida**: JPG, qualidade 93
- **Safe zones**: conteudo entre top 260px e bottom 350px
- **Fonte**: Inter (Google Fonts)
- **Processo**: HTML → renderizado via Playwright → JPG

### Formato de Posts de Feed
- **Dimensao**: 1080 x 1080 px
- **Formato de saida**: JPG, qualidade 93
- **Fonte**: Inter (Google Fonts)

### Script de renderizacao (Playwright)

```javascript
const { chromium } = require('playwright');
const browser = await chromium.launch();

// Story (1080x1920)
const ctx = await browser.newContext({
  viewport: { width: 1080, height: 1920 },
  deviceScaleFactor: 1
});
const page = await ctx.newPage();
await page.goto('file:///caminho/story.html', { waitUntil: 'networkidle' });
await page.screenshot({ path: 'story.jpg', type: 'jpeg', quality: 93 });

// Post (1080x1080)
const ctx2 = await browser.newContext({
  viewport: { width: 1080, height: 1080 },
  deviceScaleFactor: 1
});
```

### Postagem via Windsor.ai
- Connector: instagram
- Account ID: 17841467829329507
- Acoes: create_story, create_image_post, create_video_post, create_carousel_post

### Template de Story (HTML)

```html
<body style="margin:0;width:1080px;height:1920px;background:linear-gradient(...);">
  <!-- Conteudo centralizado entre 260px e 1570px -->
  <div style="position:absolute;top:260px;left:0;right:0;bottom:350px;
              display:flex;flex-direction:column;align-items:center;
              justify-content:center;padding:60px;text-align:center;">
    <!-- Titulo, texto, CTA -->
  </div>
  <!-- Logo no rodape -->
  <div style="position:absolute;bottom:120px;width:100%;text-align:center;">
    @projetopatasseguras
  </div>
</body>
```

### Estrategia de publicacao
- **1 conteudo por dia** (nao postar varios no mesmo dia)
- Alternar entre stories e posts de feed
- Horarios variados (manhã a noite)
- Conteudo emocional com CTA claro para doacao
- Agendamento via send_later (CCR) que dispara nesta sessao com Windsor

---

## Componentes CSS Reutilizaveis

### Cards (.card)
```css
.card {
  background: var(--white);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  margin: 20px 0;
}
```

### Botao CTA primario
```css
.nav-cta, .cta-box a {
  background: var(--orange);
  color: #fff;
  padding: 10-14px 22-32px;
  border-radius: 10-12px;
  font-weight: 800-900;
  font-size: 14-16px;
  transition: all .2s;
}
:hover { background: var(--orange-light); transform: translateY(-1px); }
```

### CTA Box (gradiente)
```css
.cta-box {
  background: linear-gradient(135deg, var(--teal), var(--teal-dark));
  border-radius: 20px;
  padding: 32px;
  text-align: center;
}
/* Texto branco, botao orange */
```

### Toggle pill (frequencia)
```css
.freq-toggle {
  display: flex;
  background: var(--cream);
  border-radius: 10px;
  padding: 4px;
}
.freq-opt.active {
  background: var(--white);
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
}
```

### Botao WhatsApp flutuante
```css
.wpp-fab {
  position: fixed;
  bottom: 24px; right: 24px;
  background: #25D366;
  width: 60px; height: 60px;
  border-radius: 50%;
  box-shadow: 0 4px 16px rgba(0,0,0,0.18);
}
```

---

## Como Replicar para Outro Projeto

### 1. Estrutura minima
```
novo-projeto/
├── index.html          # Copiar e adaptar textos/cores
├── api/
│   └── create-preference.js  # Copiar (so muda o nome do produto)
├── guia/
│   └── *.html          # Criar paginas SEO seguindo o template
├── sitemap.xml         # Listar todas as paginas
├── robots.txt          # Apontar pro sitemap
└── vercel.json         # Configuracao Vercel
```

### 2. Configuracao
1. Criar repositorio no GitHub
2. Importar no Vercel
3. Configurar `STRIPE_SECRET_KEY` nas env vars do Vercel
4. Configurar dominio no Vercel
5. Adaptar cores no `:root` do CSS
6. Trocar textos, logo SVG e banner

### 3. Pagamentos
- Criar conta Stripe
- Habilitar Pix na conta Stripe (Settings > Payment Methods)
- Colocar a secret key no Vercel

### 4. SEO
- Cada pagina de guia deve ter:
  - Title com keyword + ano
  - Meta description com keyword natural
  - JSON-LD Article + FAQPage (4 perguntas)
  - Canonical URL
  - Open Graph tags
- Adicionar no sitemap.xml
- Submeter sitemap no Google Search Console

### 5. Instagram
- Criar stories e posts em HTML (1080x1920 / 1080x1080)
- Renderizar com Playwright
- Postar 1x por dia
- Conteudo emocional > educativo para conversao
- CTA claro em cada conteudo

---

## Checklist de Lancamento

- [ ] Cores adaptadas no :root
- [ ] Textos e logo substituidos
- [ ] Banner.jpg trocado
- [ ] STRIPE_SECRET_KEY configurada no Vercel
- [ ] Dominio configurado
- [ ] Canonical URLs atualizadas em todas as paginas
- [ ] JSON-LD com dados corretos do projeto
- [ ] Sitemap com todas as paginas
- [ ] robots.txt apontando pro sitemap
- [ ] Google Search Console configurado
- [ ] Instagram conectado
- [ ] WhatsApp FAB com mensagem correta
- [ ] Teste de Pix (gerar e verificar QR)
- [ ] Teste de cartao (redirecionar pro Stripe)
- [ ] Teste de assinatura mensal
- [ ] Teste mobile (responsividade)
