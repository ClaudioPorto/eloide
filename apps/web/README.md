# Eloide Web (Next.js)

Frontend mobile-first do Eloide para onboarding inicial e fluxo web principal.

## Desenvolvimento local

```bash
npm run dev
```

Aplicação disponível em `http://localhost:3000`.

## Build

```bash
npm run build
npm run start
```

## Configuração de API

Defina `NEXT_PUBLIC_API_URL` para apontar para a API (ex.: `http://localhost:3001`).

No ambiente Docker raiz, isso já é injetado via `compose.yaml`.

## Docker

O projeto usa `output: "standalone"` para empacotamento no container web.

Para subir a stack completa (web + api + postgres), execute na raiz:

```bash
npm run docker:up
```
