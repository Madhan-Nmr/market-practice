# StockGuru Paper

## Overview

StockGuru Paper is a paper trading (simulated stock trading) mobile application built with Expo/React Native. Users can practice buying and selling NSE (National Stock Exchange of India) stocks with virtual money (starting balance of ₹10,00,000). The app features user authentication, a portfolio tracker, transaction history, a leaderboard, and customizable settings (dark/light theme, grid/list layout). It runs as an Expo app with a companion Express backend server.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo/React Native)

- **Framework**: Expo SDK 54 with React Native 0.81, using expo-router for file-based routing
- **Routing structure**: File-based routing via `expo-router` with the following route groups:
  - `app/(auth)/` — Login, register, forgot-password screens (modal presentation)
  - `app/(tabs)/` — Main tab navigation with Dashboard, Stocks, Portfolio, History tabs
  - `app/stock/[symbol]` — Dynamic stock detail/trading screen
  - `app/leaderboard` — Leaderboard screen
  - `app/settings` — Settings screen
  - `app/index` — Entry point that redirects based on auth state
- **State management**: React Context for auth (`lib/auth-context.tsx`) and settings (`lib/settings-context.tsx`), plus TanStack React Query for server data fetching
- **Theming**: Custom dark/light theme system defined in `constants/colors.ts`, managed by `SettingsProvider`. Default theme is dark.
- **Fonts**: Inter font family (400, 500, 600, 700 weights) via `@expo-google-fonts/inter`
- **Platform support**: iOS, Android, and Web. Platform-specific code (haptics, blur effects, keyboard handling) is conditionally applied.

### Data Storage (Client-Side)

- **Primary storage**: AsyncStorage (`@react-native-async-storage/async-storage`) is used for ALL user data, portfolio, transactions, and settings. This is a fully client-side data model — no server database is used for app data currently.
- **Storage keys**: `stockguru_auth_user`, `stockguru_users`, `stockguru_portfolio`, `stockguru_transactions`, `stockguru_theme`, `stockguru_layout`
- **Data models** (defined in `lib/storage.ts`):
  - `UserData` — id, name, email, password, balance, createdAt
  - `PortfolioItem` — userId, symbol, stockName, quantity, avgPrice
  - `Transaction` — id, userId, symbol, stockName, type (buy/sell), quantity, price, total, timestamp
- **Default balance**: ₹10,00,000 (1 million INR)

### Stock Data

- **Stock prices are simulated** — `lib/stock-data.ts` contains a hardcoded list of ~42 NSE stocks with base prices. The `getStockPrice` function generates pseudo-random price movements. No real market data API is used.
- Prices refresh on a 15-second interval on the stock detail screen.

### Backend (Express Server)

- **Framework**: Express 5 running on Node.js
- **Location**: `server/` directory with `index.ts` (entry), `routes.ts` (API routes), `storage.ts` (in-memory storage)
- **Current state**: The server is mostly a scaffold. Routes file creates an HTTP server but has no application routes defined yet. The server storage uses an in-memory `Map` for users.
- **CORS**: Configured to allow Replit domains and localhost origins
- **Build**: Server is built with esbuild for production (`server:build` script), uses tsx for development (`server:dev`)
- **Static serving**: In production, the server serves the Expo web build from a `dist/` directory

### Database Schema (Drizzle/PostgreSQL)

- **Schema location**: `shared/schema.ts` — defines a `users` table with id, username, password using Drizzle ORM with PostgreSQL dialect
- **Current usage**: The Drizzle schema is set up but not actively connected to the app's functionality. The app currently uses AsyncStorage for all data. The schema exists as infrastructure for future server-side data persistence.
- **Drizzle config**: `drizzle.config.ts` points to `DATABASE_URL` env var, outputs migrations to `./migrations/`
- **Validation**: Uses `drizzle-zod` for insert schema validation

### Key Design Decisions

1. **Client-side storage over server DB**: All user data lives in AsyncStorage. This means data is device-local and won't sync across devices. The server infrastructure exists but isn't wired up for data persistence yet.
2. **Simulated stock prices**: Rather than integrating a real market data API, stock prices are algorithmically generated from base prices. This keeps the app simple and avoids API costs/rate limits.
3. **File-based routing**: Expo Router provides Next.js-style file-based routing, making navigation structure clear from the directory layout.
4. **Theme system**: A custom theme context wraps the entire app rather than using a third-party theming library, giving full control over colors in both dark and light modes.

## External Dependencies

### Core Framework
- **Expo SDK 54** — Mobile app framework
- **React 19.1** / **React Native 0.81** — UI framework
- **expo-router 6** — File-based routing

### Server
- **Express 5** — HTTP server
- **pg** — PostgreSQL client (available but not actively used by the app)
- **Drizzle ORM** — Database ORM (schema defined, not fully integrated)

### UI Libraries
- `expo-linear-gradient` — Gradient backgrounds
- `expo-blur` / `expo-glass-effect` — Visual effects
- `expo-haptics` — Haptic feedback (native only)
- `react-native-gesture-handler` — Gesture handling
- `react-native-reanimated` — Animations
- `react-native-keyboard-controller` — Keyboard-aware scrolling
- `@expo/vector-icons` / `@expo-google-fonts/inter` — Icons and fonts

### Data & State
- `@tanstack/react-query` — Server state management (client configured in `lib/query-client.ts`)
- `@react-native-async-storage/async-storage` — Local persistent storage
- `zod` — Schema validation (via drizzle-zod)

### Database (Provisioned but Underutilized)
- **PostgreSQL** — Database is expected via `DATABASE_URL` environment variable
- **Drizzle Kit** — Migration tooling (`npm run db:push`)

### Build Tools
- `esbuild` — Server bundling
- `tsx` — TypeScript execution for development
- `patch-package` — Dependency patching (runs on postinstall)