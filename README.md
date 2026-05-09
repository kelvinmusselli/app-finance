# MeuDin · Gestão Financeira Pessoal

Aplicativo PWA inspirado no antigo Guia Bolso para controle de despesas e entradas, com dark mode, gráficos, lembretes via push notifications e armazenamento 100% local (localStorage).

## Recursos

- Definir manualmente o dia de início do mês (ciclo financeiro)
- Adicionar / apagar despesas e entradas
- Categorias pré-definidas (Alimentação, Transporte, Moradia, etc.) + categorias customizadas
- Dashboard com saldo, gráfico de pizza por categoria e gráfico de barras diário (Recharts)
- Tela de transações com busca e filtro
- Lembretes com Notification API + Service Worker (funciona offline)
- Dark mode com modo "Sistema"
- Limpar cache e resetar conta do zero
- Backup: exportar/importar JSON
- Persistência total em `localStorage`
- PWA instalável (manifest + Service Worker com cache offline)
- Pronto para deploy na Vercel

## Stack

- React 18 + Vite 5
- Tailwind CSS 3 (com `darkMode: 'class'`)
- Recharts para gráficos
- Vitest + React Testing Library + jsdom para testes

## Rodando localmente

```bash
npm install
npm run dev          # http://localhost:5173
```

## Build

```bash
npm run build
npm run preview      # serve o dist/
```

## Testes

```bash
npm test             # roda toda a suite (unit + integração)
npm run test:watch   # modo watch
npm run test:coverage
```

A suíte cobre:

- **Unitários**: utils de período (`getCurrentPeriod`, `clampStartDay`), formatação BRL, parsing de valores, storage (localStorage), reducer de finanças (CRUD, reset, hidratação), seletores (totais, categorias, série diária).
- **Integração**: fluxo completo de adicionar/apagar transação, alternar dark mode, alterar dia de início e persistir no localStorage, reset da conta, validação de formulário.

## Publicando na Vercel

### Opção 1 — via interface (recomendado)

1. Crie um repositório Git e suba o projeto:

   ```bash
   git init
   git add .
   git commit -m "feat: MeuDin v1"
   git branch -M main
   git remote add origin <seu-repo-git>
   git push -u origin main
   ```

2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. A Vercel detecta o framework Vite automaticamente. Os defaults já estão certos:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Clique em **Deploy**.

O `vercel.json` já está configurado para:
- Reescrever rotas para `index.html` (SPA fallback).
- Servir `/sw.js` com cache desabilitado e header `Service-Worker-Allowed`.
- Servir `/manifest.webmanifest` com o content-type correto.

### Opção 2 — via CLI

```bash
npm i -g vercel
vercel login
vercel              # primeira vez (configura projeto)
vercel --prod       # publica em produção
```

## Estrutura

```
public/
  icon.svg, icon-192.png, icon-512.png
  manifest.webmanifest
  sw.js                 # Service Worker (cache offline + agendamento de notificações)
src/
  components/           # Header, BottomNav, Modal, TransactionForm, etc.
  pages/                # Dashboard, Transactions, Reminders, Settings
  store/                # FinanceContext, ThemeContext, financeReducer, selectors
  utils/                # period, format, id, storage, notifications
  test/                 # setup do Vitest e teste de integração
```

## Notas sobre Push Notifications

A versão atual usa a **Notification API local** com agendamento via Service Worker:
- O usuário precisa permitir notificações (botão na aba Lembretes).
- Quando o app está aberto ou recém-instalado como PWA, o SW agenda o disparo via `setTimeout` em background.
- Para push real com app fechado por dias, seria necessário um backend (ex.: Web Push + servidor com VAPID ou Firebase Cloud Messaging) — fora do escopo desta versão por escolha do usuário.

## Licença

Uso pessoal.
# app-finance
# app-finance
