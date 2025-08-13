# Pokemon App

A modern React-based Pokemon application built with TypeScript, Vite, and Tailwind CSS. This app allows users to browse, search, and view detailed information about Pokemon with a beautiful, responsive UI.

## 🚀 Features

- **Pokemon Browsing**: Browse through a comprehensive list of Pokemon
- **Search & Filtering**: Advanced search and filtering capabilities
- **Detailed Views**: In-depth Pokemon information and statistics
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Modern UI**: Built with Radix UI components and Framer Motion animations
- **State Management**: React Query for efficient data fetching and caching
- **Type Safety**: Full TypeScript support throughout the application

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS 4, Radix UI components
- **State Management**: TanStack React Query
- **Routing**: Wouter (lightweight router)
- **Animations**: Framer Motion
- **Icons**: Lucide React, React Icons
- **Forms**: React Hook Form with Zod validation
- **Backend**: Express.js with session management
- **Database**: Drizzle ORM with Neon Database

## 📁 Project Structure

```
pokemon-app/
├── public/                    # Static assets
│   └── vite.svg
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── ui/              # Radix UI components
│   │   │   ├── accordion.tsx
│   │   │   ├── alert-dialog.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...          # Other UI components
│   │   ├── loading-skeleton.tsx
│   │   ├── pokemon-card.tsx
│   │   └── search-filters.tsx
│   ├── hooks/               # Custom React hooks
│   │   ├── use-debounced-value.tsx
│   │   ├── use-favorites.tsx
│   │   ├── use-mobile.tsx
│   │   ├── use-pokemon.tsx
│   │   └── use-toast.ts
│   ├── lib/                 # Utility libraries and configurations
│   │   ├── favorites-storage.ts
│   │   ├── pokemon-api.ts
│   │   ├── queryClient.ts
│   │   └── utils.ts
│   ├── pages/               # Page components
│   │   ├── not-found.tsx
│   │   ├── pokemon-detail.tsx
│   │   └── pokemon-list.tsx
│   ├── shared/              # Shared schemas and server code
│   │   ├── schema.ts
│   │   └── server/
│   │       ├── index.ts
│   │       ├── routes.ts
│   │       ├── storage.ts
│   │       └── vite.ts
│   ├── App.tsx              # Main application component
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles
├── components.json          # UI components configuration
├── eslint.config.js         # ESLint configuration
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── tsconfig.app.json        # App-specific TypeScript config
├── tsconfig.node.json       # Node-specific TypeScript config
└── vite.config.ts           # Vite build configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- pnpm (recommended package manager)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd pokemon-app
```

2. Install dependencies:

```bash
pnpm install
```

3. Start the development server:

```bash
pnpm dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm lint` - Run ESLint

## 🎨 UI Components

The application uses a comprehensive set of UI components built with Radix UI primitives and styled with Tailwind CSS:

- **Layout Components**: Card, Accordion, Collapsible, Separator
- **Form Components**: Input, Select, Checkbox, Radio Group, Switch
- **Navigation**: Breadcrumb, Navigation Menu, Pagination, Tabs
- **Feedback**: Alert, Toast, Progress, Skeleton
- **Overlay**: Dialog, Popover, Tooltip, Hover Card
- **Data Display**: Table, Avatar, Badge, Calendar

## 🔧 Configuration

### Vite Configuration

The project uses Vite with the following plugins:

- `@vitejs/plugin-react-swc` - Fast React refresh with SWC
- `@tailwindcss/vite` - Tailwind CSS integration

### TypeScript Configuration

- Strict type checking enabled
- Path aliases configured (`@` points to `src/`)
- Separate configs for app and Node.js environments

### ESLint Configuration

- TypeScript-aware linting rules
- React-specific linting with `eslint-plugin-react-hooks`
- Strict type checking rules enabled

## 📱 Responsive Design

The application is built with a mobile-first approach using Tailwind CSS:

- Responsive breakpoints for all screen sizes
- Touch-friendly interactions
- Optimized layouts for mobile, tablet, and desktop

## 🎯 Key Features Implementation

### Pokemon Data Management

- Efficient data fetching with React Query
- Caching and background updates
- Optimistic updates for better UX

### Search and Filtering

- Debounced search input
- Advanced filtering options
- Real-time search results

### Favorites System

- Local storage for user preferences
- Persistent favorite Pokemon list
- Easy add/remove functionality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
