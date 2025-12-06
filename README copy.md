# ZapBot Front

Interface web moderna construída em **Next.js + React** para operar todas as rotas expostas pela API ZapBot. O objetivo é facilitar o envio de mensagens automáticas via Evolution API, concentrando em um só painel o gerenciamento de usuários, mensagens personalizadas, fluxos e instâncias.

## Tecnologias principais

- **Next.js 16 / React 19** – Estrutura base, roteamento via App Router e otimizações de build.
- **TypeScript** – Tipagem de todas as chamadas do Swagger (`src/lib/types.ts`) e dos hooks/ componentes.
- **shadcn/ui + Tailwind CSS** – Biblioteca de componentes atômicos com estilização consistente.
- **@tanstack/react-query** – Cache e sincronização das requisições (login, usuários, mensagens, fluxos, Evolution API, health check).
- **Zod + React Hook Form** – Validação declarativa dos formulários (auth, usuários, mensagens, fluxos, instâncias, disparos).
- **Feature-Based Architecture** – Cada domínio fica isolado em `src/features/<nome>`, com `api/`, `hooks/` e `components/`.

## Estrutura do projeto

```
src/
 ├─ app/                    # Next.js App Router (layout global + página principal)
 ├─ components/ui/          # Componentes reutilizáveis do shadcn/ui
 ├─ features/
 │   ├─ auth/               # Contexto de autenticação e card de login
 │   ├─ custom-messages/    # CRUD de mensagens personalizadas
 │   ├─ evolution/          # Integrações Evolution API (instâncias, QR, disparos)
 │   ├─ health/             # Widget de status do backend
 │   ├─ layout/             # AppShell (header, branding, logout)
 │   └─ users/              # Listagem e criação de usuários
 ├─ lib/                    # Cliente HTTP, tipos do Swagger, utilidades
 └─ providers/              # React Query + AuthProvider no layout global
```

## Pré-requisitos

- Node.js 18.18+ (recomendado 20.x)
- npm 9+
- Backend ZapBot acessível (definir URL via `NEXT_PUBLIC_API_BASE_URL`)

## Configuração

1. **Instale as dependências**

   ```bash
   npm install
   ```

2. **Variáveis de ambiente**

   Crie um `.env.local` e configure o endpoint do backend:

   ```bash
   NEXT_PUBLIC_API_BASE_URL=https://sua-api-zapbot.com
   ```

   > O painel usa autenticação via `/login` (form-urlencoded). O token retornado é armazenado no `AuthProvider` e enviado automaticamente nas rotas protegidas (`/users`, `/custom_messages`, `/message_flows`, `/evolution_api/*`).

## Scripts disponíveis

- `npm run dev` – Sobe o Next.js em modo desenvolvimento (`http://localhost:3000`).
- `npm run lint` – Executa ESLint (config `eslint.config.mjs`, baseado em `eslint-config-next/core-web-vitals`).
- `npm run build` – Build de produção (Turbopack) com checagem TypeScript.
- `npm run start` – Inicia a aplicação já compilada.

## Fluxo de uso

1. **Health check** – Verifique se o backend está ok no widget “Status da API”.
2. **Login** – Gere o token de acesso via formulário (usuário/senha do backend).
3. **Usuários** – Liste e crie usuários com controle de ativação.
4. **Mensagens personalizadas** – Cadastre textos/mídias e visualize o catálogo.
5. **Fluxos** – Monte sequências ordenadas de mensagens e consulte detalhes por ID.
6. **Evolution API** – Crie instâncias, consulte status/QR code e envie mensagens avulsas, custom ou baseadas em fluxos.

## Boas práticas

- Valide o payload com as mesmas regras usadas no backend (por isso Zod espelha o Swagger).
- Configure HTTPS + domínio correto no `NEXT_PUBLIC_API_BASE_URL` para evitar bloqueios CORS.
- Tokens são persistidos em `localStorage`; use “Sair” para limpar credenciais compartilhadas.

Com isso o projeto já está pronto para desenvolvimento e para deploy em qualquer provedor suportado pelo Next.js. Ajuste o tema, componentes ou rotas conforme o backend evoluir. Bons envios! 🚀
