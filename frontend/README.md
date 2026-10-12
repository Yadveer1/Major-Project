# CampusOS Frontend

> **Unified Smart Campus Operations & Student Services Platform**

CampusOS is a centralized digital web application for managing university grievance resolution, facilities & venue bookings, events & hackathons, student societies, verifiable digital credentials, notice bulletins, and campus analytics.

---

## 🛠️ Technology Stack
- **Framework**: React 19 + TypeScript + Vite 8
- **Styling**: Tailwind CSS 3.4
- **Routing**: React Router v7
- **Server State**: TanStack Query v5
- **Client State**: Zustand v5
- **Icons**: Lucide React
- **Charts**: Recharts
- **Forms & Validation**: React Hook Form + Zod
- **Real-Time WebSockets**: `@stomp/stompjs` + `sockjs-client`
- **Testing**: Vitest + React Testing Library + jsdom
- **Containerization**: Docker (multi-stage) + Nginx Alpine

---

## 📋 System Requirements
- Node.js >= 20.x
- npm >= 10.x
- Backend running on `http://localhost:8080` (or configured via environment)

---

## ⚙️ Environment Variables
Create a `.env` file in the `frontend` root based on `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_WS_URL=http://localhost:8080/ws
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
The app will run locally at `http://localhost:5173`.

### 3. Run Production Build
```bash
npm run build
```
Generates production-optimized and code-split assets in `dist/`.

### 4. Run Test Suite
```bash
npm run test
```

---

## 🐳 Docker Deployment
Build and run the frontend via the multi-stage Dockerfile:

```bash
# Build Docker image
docker build -t campusos-frontend .

# Run container on port 80
docker run -p 80:80 campusos-frontend
```

The production Nginx configuration (`nginx.conf`) handles SPA routing fallbacks and asset caching automatically.

---

## 📂 Project Structure
```
frontend/
├── src/
│   ├── api/          # Typed API services & centralized Axios client with interceptors
│   ├── components/   # Atomic UI tokens (Button, Input, Select, Badge, Card, Modal, Table, Tabs)
│   ├── context/      # STOMP WebSocket provider with real-time query invalidation
│   ├── features/     # Feature-specific modals (Feedback, Complaints)
│   ├── layouts/      # AppLayout, AuthLayout, PublicLayout
│   ├── pages/        # Role dashboards & operational pages
│   ├── routes/       # ProtectedRoute, RoleRoute, code-split AppRoutes
│   ├── stores/       # Zustand authStore & uiStore
│   ├── types/        # TypeScript interfaces matching backend DTOs
│   ├── utils/        # Date formatters, SLA calculators, classNames utility
│   └── test/         # Unit and integration test suites
├── nginx.conf        # Production Nginx reverse proxy
├── Dockerfile        # Multi-stage production container
└── vite.config.ts    # Bundler config, path aliases & proxy
```
