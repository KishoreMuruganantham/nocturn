<p align="center">
  <img src="public/favicon.svg" alt="Nocturn Logo" width="80" height="80" />
</p>

<h1 align="center">Nocturn</h1>

<p align="center">
  <strong>Your AI-Powered Night Study Companion</strong>
</p>

<p align="center">
  An offline-first homework assistant that provides step-by-step solutions across every subject — math, science, English, history, computer science, and more.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.2-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License" />
</p>

---

## Screenshots

### Landing Page
![Landing Page](screenshots/landing.png)

### Chat Interface
![Chat](screenshots/chat.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Subjects
![Subjects](screenshots/subjects.png)

### Settings
![Settings](screenshots/settings.png)

### 404 Page
![404 Page](screenshots/404.png)

---

## Features

- **Step-by-Step Solutions** — Break down complex problems into clear, digestible steps with detailed explanations
- **Multi-Subject Support** — Math, Science, English, History, Computer Science, Languages, and custom subjects
- **LaTeX Math Rendering** — Beautiful equation rendering powered by KaTeX
- **Progress Tracking** — Track questions asked, streaks, subject breakdown, and weekly activity
- **100% Offline** — Works entirely in the browser with no server dependency. All data stored in localStorage
- **WebGL Shader Hero** — Stunning animated shader background on the landing page
- **Dark Theme** — Purpose-built dark interface with amber accents, designed for late-night study sessions
- **Export & Backup** — Export all your study data as JSON
- **Responsive Design** — Fully responsive across desktop, tablet, and mobile
- **Custom 404 Page** — Themed error page with navigation options

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16.2](https://nextjs.org/) (App Router) |
| Language | [TypeScript](https://www.typescriptlang.org/) (Strict Mode) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Animations | [Framer Motion](https://www.framer.com/motion/) |
| State | [Zustand](https://zustand-demo.pmnd.rs/) |
| Math | [KaTeX](https://katex.org/) + rehype-katex + remark-math |
| Markdown | [React Markdown](https://github.com/remarkjs/react-markdown) |
| Icons | [Lucide React](https://lucide.dev/) |
| UI Primitives | [Radix UI](https://www.radix-ui.com/) |
| Graphics | WebGL2 GLSL Shaders |

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/KishoreMuruganantham/nocturn.git
cd nocturn

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
# Build static export
npm run build

# Output will be in the `out/` directory
```

### Deploy to Surge

```bash
npm install -g surge
npm run build
cp out/index.html out/200.html
surge ./out your-domain.surge.sh
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Landing page
│   ├── chat/               # Chat interface
│   ├── dashboard/          # Progress dashboard
│   ├── subjects/           # Subject selection
│   └── profile/            # Settings & preferences
├── components/
│   ├── blocks/             # Feature section blocks
│   ├── chat/               # Chat components (container, input, bubbles)
│   ├── illustrations/      # SVG illustrations (owl mascot, icons)
│   ├── landing/            # Landing page sections
│   ├── layout/             # Sidebar, header
│   └── ui/                 # Reusable UI components
├── lib/                    # Utilities (AI engine, sanitization, rate limiting)
├── store/                  # Zustand stores (chat, progress)
└── types/                  # TypeScript type definitions
```

## How It Works

1. **Ask Your Question** — Type or paste any homework problem
2. **Get Step-by-Step Help** — The AI engine breaks it into clear steps with explanations
3. **Track & Improve** — See your streaks grow, identify weak areas, and track progress over time

## Color System

| Token | Value | Usage |
|-------|-------|-------|
| Background (Landing) | `#0a0a0a` | Landing page sections |
| Background (App) | `#131318` | Inner app pages |
| Surface | `rgba(255,255,255,0.03)` | Glass card backgrounds |
| Amber Primary | `#f59e0b` | Accents, CTAs, icons |
| Amber Light | `#fbbf24` | Hover states, highlights |
| Amber Warm | `#FFC174` | Active nav items, links |
| Text Primary | `#e4e1e9` | Main body text |
| Text Secondary | `#D8C3AD` | Descriptions, labels |
| Text Muted | `#a3a3a3` | Timestamps, metadata |

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## Author

**Kishore Muruganantham**

- GitHub: [@KishoreMuruganantham](https://github.com/KishoreMuruganantham)
- Email: kishore.muruganantham@gmail.com
