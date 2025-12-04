# SaaS Cloud Platform Dashboard

## Overview

This is a futuristic SaaS cloud platform dashboard application that provides tenant management, deployment workflows, and real-time system monitoring. The application features a glassmorphic dark UI with neon accents (cyan and purple gradients), inspired by modern Web3 platforms like Vercel, Sui.io, and Chain.link.

The platform allows users to:
- Monitor system metrics (CPU, memory, network) in real-time
- Manage multiple tenants with quota tracking and health status
- Deploy applications via Git URL with automatic language detection
- View deployment logs and system analytics

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Wouter for client-side routing instead of React Router.

**UI Components**: Built with shadcn/ui component library (Radix UI primitives) following the "new-york" style variant. All components use Tailwind CSS with a custom glassmorphic design system.

**Design System**: 
- Futuristic dark mode with deep slate/black backgrounds (#0a0a0a, #0f172a)
- Glassmorphic cards using `bg-white/5` with `backdrop-blur` effects
- Neon accent colors: Electric cyan (#00f0ff, #06b6d4) and purple (#a855f7, #c026d3)
- Gradient borders and glowing effects for interactive elements
- Monospace fonts (JetBrains Mono, Fira Code) for all technical data/metrics
- Sans-serif (Inter) for UI text and headings

**State Management**: TanStack Query (React Query) for server state, with custom query client configured for fetch-based API requests.

**Build Tool**: Vite with custom configuration for development and production builds. Development includes Replit-specific plugins for error overlays, cartographer, and dev banners.

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js.

**API Design**: RESTful API with endpoints for:
- Tenant management (CRUD operations)
- Deployment operations (create, scan, update)
- Metrics and logs retrieval

**Storage Layer**: Currently using in-memory storage (`MemStorage` class) with mock data for development. The architecture supports swapping to a database-backed implementation through the `IStorage` interface.

**Request Logging**: Custom middleware that logs all API requests with timing, status codes, and response data.

**Static File Serving**: Production builds serve the compiled React app from the `dist/public` directory. Development uses Vite's middleware mode with HMR.

### Data Storage

**ORM**: Drizzle ORM configured for PostgreSQL (though currently using in-memory storage).

**Schema Design**:
- **Users**: Authentication with username/password
- **Tenants**: Multi-tenant support with quota tracking, active pod counts, monthly spend, and health status
- **Deployments**: Git-based deployments with language detection, commit tracking, and status management
- **Metrics/Logs**: Real-time system monitoring data (CPU, memory, network)

**Supported Languages**: Python 3.9/3.10/3.11, Node.js 18/20, Go 1.21, Rust 1.75, Java 17, Ruby 3.2, Dockerfile
**Unsupported Languages**: PHP, Perl (tracked separately)

### Build System

**Production Build**: Two-step process using custom build script (`script/build.ts`):
1. Vite builds the frontend React application to `dist/public`
2. esbuild bundles the Express server to `dist/index.cjs` with selective dependency bundling (allowlist for faster cold starts)

**Development**: TSX for running TypeScript server directly, Vite dev server for frontend with HMR.

## External Dependencies

### UI Framework
- **shadcn/ui**: Component library built on Radix UI primitives
- **Radix UI**: Headless accessible components (dialogs, dropdowns, tooltips, etc.)
- **Tailwind CSS**: Utility-first CSS framework with custom theme
- **class-variance-authority**: For component variant management
- **Lucide React**: Icon library

### Data Visualization
- **Recharts**: Charting library for real-time metrics visualization (area charts, responsive containers)

### Forms & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation for API requests and forms
- **@hookform/resolvers**: Zod integration with React Hook Form

### Database & ORM
- **Drizzle ORM**: TypeScript ORM with PostgreSQL dialect
- **pg**: PostgreSQL client library
- **connect-pg-simple**: PostgreSQL session store (for future session management)

### API & State Management
- **TanStack Query**: Server state management and caching
- **Wouter**: Lightweight client-side routing

### Build Tools
- **Vite**: Frontend build tool and dev server
- **esbuild**: Server bundler for production
- **tsx**: TypeScript execution for development

### Development Tools (Replit-specific)
- **@replit/vite-plugin-runtime-error-modal**: Error overlay
- **@replit/vite-plugin-cartographer**: Development tooling
- **@replit/vite-plugin-dev-banner**: Development banner

### Utilities
- **date-fns**: Date manipulation
- **nanoid**: Unique ID generation
- **clsx + tailwind-merge**: Conditional className management

## Recent Changes (December 2024)

### Frontend-Backend Integration
All frontend pages now consume backend APIs using React Query:

**Dashboard Page (`/`)**
- Fetches real-time metrics from `/api/metrics` with 2-second refetchInterval
- Fetches log entries from `/api/logs` with 3-second refetchInterval
- Fetches cluster status from `/api/cluster/status`
- Includes loading skeletons and error states

**Deploy Page (`/deploy`)**
- Uses useMutation to call `/api/deployments/scan` for Git URL scanning
- Uses useMutation to call `/api/deployments` for creating deployments
- Language detection is now consistent with shared/schema.ts

**Tenants Page (`/tenants`)**
- Fetches tenant list from `/api/tenants`
- Includes loading skeletons for stats cards and table
- Includes error state display

### API Endpoints
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/tenants` | GET | List all tenants |
| `/api/tenants/:id` | GET | Get tenant by ID |
| `/api/tenants` | POST | Create new tenant |
| `/api/tenants/:id` | PATCH | Update tenant |
| `/api/deployments` | GET | List all deployments |
| `/api/deployments` | POST | Create new deployment |
| `/api/deployments/scan` | POST | Scan Git repository and detect language |
| `/api/metrics` | GET | Get real-time CPU, memory, network metrics |
| `/api/logs` | GET | Get system log entries |
| `/api/cluster/status` | GET | Get cluster health status |

### Design System Implementation
- Custom glassmorphic utility classes in `index.css`
- Glow effects: `.glow-cyan`, `.glow-purple`, `.glow-red`
- Status indicators: `.status-dot`, `.status-healthy`, `.status-warning`, `.status-critical`
- Monospace data styling: `.mono-data`
- Gradient border effects: `.gradient-border`
- Custom animations: `animate-spin-slow`, `animate-pulse-glow`