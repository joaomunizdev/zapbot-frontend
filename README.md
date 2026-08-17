<div align="center">
  <img src="./public/logo_light.svg" alt="ZapBot" width="180" />

  # ZapBot Frontend

  Web interface for managing WhatsApp automation, reusable messages, messaging flows, and Evolution API instances.
</div>

## Overview

ZapBot Frontend is the web application for the ZapBot automation platform. It provides a centralized interface for connecting WhatsApp instances, creating reusable messages, composing ordered messaging flows, managing users, and importing existing automation backups.

The application communicates with the ZapBot Backend API and uses the Evolution API indirectly through the backend to handle WhatsApp connections and message delivery.

## Main Features

- User registration and authentication with access and refresh tokens
- Protected dashboard routes and persistent user sessions
- WhatsApp instance creation and management
- QR Code connection flow for Evolution API instances
- Instance connection status monitoring, logout, and deletion
- Custom message management
- Support for reusable text and media messages
- Ordered message flow creation and editing
- Visual flow representation using React Flow
- Flow filtering and pagination
- User management
- Backup import associated with a WhatsApp instance
- XLSX export for invalid records returned during imports
- Responsive interface with light and dark theme support

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Next.js 16 |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI primitives | Radix UI |
| Server state | TanStack Query |
| Tables | TanStack Table |
| Forms | React Hook Form |
| Validation | Zod |
| Flow visualization | React Flow |
| Icons | Lucide React |
| Theme | next-themes |

## Architecture

The project uses the Next.js App Router and organizes business functionality by feature.

```text
src/
├── app/
│   ├── dashboard/
│   │   ├── flowdetails/
│   │   ├── flows/
│   │   ├── messages/
│   │   └── whatsapp/
│   ├── register/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── shared/
│   ├── theme/
│   └── ui/
├── features/
│   ├── auth/
│   ├── custom-messages/
│   ├── dashboard/
│   ├── evolution/
│   ├── health/
│   ├── imports/
│   ├── layout/
│   ├── message-flows/
│   └── users/
├── lib/
└── providers/
```

Each feature generally contains its own API functions, hooks, and UI components:

```text
feature/
├── api/
├── components/
└── hooks/
```

This keeps HTTP communication, data-fetching logic, and presentation concerns separated while keeping related code close together.

## Authentication Flow

Authentication is handled by the backend with JWT access and refresh tokens.

```text
Login
  ↓
Access token + Refresh token
  ↓
AuthProvider
  ↓
Local storage persistence
  ↓
Authenticated API requests
  ↓
Protected dashboard
```

The frontend also registers a centralized unauthorized-response handler. When the API returns HTTP `401`, the local session is cleared and the user is redirected to the login page.

## WhatsApp / Evolution API Flow

The frontend never communicates directly with the Evolution API. Requests are sent to the ZapBot Backend, which owns the Evolution API integration.

```text
ZapBot Frontend
      ↓
ZapBot Backend
      ↓
Evolution API
      ↓
WhatsApp
```

From the dashboard, users can:

1. Create a messaging instance.
2. Request its QR Code.
3. Connect the instance to WhatsApp.
4. Check its connection state.
5. Send messages through the backend.
6. Disconnect or delete an instance.

## Message Flows

Message flows are composed of ordered reusable messages associated with an Evolution API instance.

A typical flow looks like:

```text
Trigger / execution
      ↓
Step 1 - Welcome message
      ↓
Step 2 - Image or audio
      ↓
Step 3 - Follow-up message
```

The frontend validates flow steps before submission and prevents duplicated step order values. Flow details can also be visualized using React Flow.

## Environment Variables

Create a local environment file from the example:

```bash
cp .env.example .env.local
```

Available variable:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the ZapBot Backend API |

## Requirements

- Node.js 20+ recommended
- npm
- ZapBot Backend running and accessible

## Installation

Clone the repository:

```bash
git clone https://github.com/joaomunizdev/zapbot-frontend.git
cd zapbot-frontend
```

Install the dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env.local
```

## Running Locally

Start the development server:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:3001
```

Make sure the backend URL configured in `NEXT_PUBLIC_API_BASE_URL` is reachable from the browser.

## Production Build

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

The production server also runs on port `3001` by default according to the project scripts.

## Linting

Run ESLint with:

```bash
npm run lint
```

## Backend Integration

The frontend consumes endpoints related to:

- Authentication and token refresh
- Users
- Custom messages
- Message flows
- Evolution API instances
- WhatsApp connection state and QR Codes
- Message sending
- Backup imports

Example API base URL:

```text
http://localhost:8000
```

The FastAPI interactive documentation is available from the backend in development mode at:

```text
http://localhost:8000/docs
```

## Related Repository

Backend API:

```text
https://github.com/joaomunizdev/zapbot-back
```

## License

No explicit license file is currently included in this repository. Add a license before distributing or accepting external contributions under specific licensing terms.
