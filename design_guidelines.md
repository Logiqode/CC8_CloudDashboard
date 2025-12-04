# SaaS Cloud Platform Dashboard - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Vercel.com, Sui.io, and chain.link - modern Web3 and cloud platform interfaces that emphasize technical precision, glassmorphism, and futuristic aesthetics.

## Core Design Principles
- **Futuristic Dark Mode**: Technical, high-performance cloud platform interface
- **Glassmorphic UI**: Layered depth with transparency and blur effects
- **Neon Accents**: Electric cyan and neon purple for interactive elements and emphasis
- **Data-First Typography**: Monospace fonts for all technical metrics and data points

---

## Color System
- **Backgrounds**: Deep slate-900 to pure black (#0a0a0a, #0f172a)
- **Primary Accents**: Electric Cyan (#00f0ff, #06b6d4) and Neon Purple (#a855f7, #c026d3)
- **Gradients**: Cyan-to-purple gradients for primary actions, borders, and status indicators
- **Glassmorphism**: White opacity (5-10%) with backdrop-blur on cards/panels

## Typography System
- **UI Text**: Sans-serif (system font stack or Inter)
  - Headings: font-semibold to font-bold, text-lg to text-2xl
  - Body: font-normal, text-sm to text-base
- **Technical Data**: Monospace font (JetBrains Mono or Fira Code via Google Fonts)
  - Used for: CPU percentages, RAM usage, commit hashes, timestamps, log output, metrics
  - Size: text-xs to text-sm for data readability

## Layout System
- **Spacing Units**: Tailwind units of 2, 4, 6, 8 for consistent rhythm (p-4, gap-6, space-y-8)
- **Sidebar Navigation**: Fixed sidebar (w-64) with glassmorphic background, neon accent borders
- **Main Content Area**: Full-height with padding (p-6 to p-8), scrollable

---

## Component Library

### Navigation
- **Sidebar**: Glassmorphic panel (bg-white/5 backdrop-blur-xl) with neon gradient border-l
- **Nav Items**: Icon + label, hover states with cyan glow effect
- **Active State**: Neon purple/cyan gradient background with increased opacity

### Cards & Panels
- **Base Card**: Glassmorphic effect (bg-white/5 backdrop-blur-md), rounded-xl, border border-white/10
- **Interactive Cards**: Hover state with enhanced border glow (border-cyan-500/50)
- **Glowing Borders**: Use box-shadow with cyan/purple for emphasis

### Deployment Wizard Components
- **Git URL Input**: Large input field with glassmorphic background, neon border on focus
- **Scanning Animation**: Pulsing gradient spinner with "Scanning..." text, show detected language in monospace
- **Language Badge**: Rounded badge with gradient background showing "Detected: Python 3.9"
- **Error State**: Red-tinted glassmorphic card with alert icon, message: "Language not supported by this runtime"

### Live Metrics Components
- **Chart Cards**: Glassmorphic containers with glowing gradient line charts
- **Metric Labels**: Monospace font for values (CPU %, Memory MB)
- **Line Charts**: Glowing cyan/purple gradient strokes, semi-transparent fill areas
- **Status Indicators**: Glowing dots (w-2 h-2 rounded-full) - green for healthy, red for critical

### Terminal/Log Stream
- **Container**: Dark background (bg-black/80), monospace font throughout
- **Text Styling**: Colored text for different log levels (cyan for info, yellow for warnings, red for errors)
- **Auto-scroll**: Fixed height with overflow-y-auto, scrollbar styled minimally

### Data Tables (Tenant View)
- **Table Structure**: Glassmorphic bg with subtle borders
- **Headers**: Uppercase, font-semibold, text-xs, text-cyan-400
- **Rows**: Hover state with bg-white/5
- **Status Badges**: Glowing dots with label (Green/Red/Yellow) using shadow effects
- **Monospace Columns**: Quota percentages, pod counts, spend amounts in monospace

### Buttons & Actions
- **Primary CTA**: Neon gradient (cyan to purple), font-semibold, px-6 py-3
- **Secondary**: Glassmorphic with border, text-cyan-400
- **Icon Buttons**: Circular, glassmorphic background, Lucide icons

---

## Interaction Patterns
- **Hover Effects**: Subtle glow and brightness increase on interactive elements
- **Focus States**: Neon border glow (ring-2 ring-cyan-500)
- **Loading States**: Pulsing gradient animations, skeleton screens with glassmorphic effect
- **Transitions**: Smooth transitions (transition-all duration-200) for hover/focus

## Visual Effects
- **Backdrop Blur**: backdrop-blur-md to backdrop-blur-xl on all glassmorphic surfaces
- **Glow Effects**: Use box-shadow with cyan/purple colors for borders and status indicators
- **Gradient Overlays**: Subtle gradients from transparent to color on charts and accents

---

## Page Sections

### Dashboard Layout
1. **Sidebar** (fixed, left): Navigation with logo, primary actions, settings
2. **Main Content Area**: 
   - Page header with breadcrumbs/title
   - Active view content (Deployment Wizard OR Metrics Dashboard OR Tenant Table)

### Deployment Wizard View
- Hero-style input area with large Git URL field
- Step indicator showing current phase (Input → Scanning → Configuration → Deploy)
- Language detection display with badge and technical details
- Error state overlay when unsupported language detected

### Metrics Dashboard View
- Grid layout (grid-cols-2 gap-6) for metric cards
- Full-width live log terminal at bottom
- Real-time data visualization with glowing charts

### Admin Tenant View
- Full-width data table
- Filter/search bar at top with glassmorphic styling
- Export/action buttons in table header

---

## Images
No hero images required - this is a technical dashboard interface focused on data visualization and functionality.