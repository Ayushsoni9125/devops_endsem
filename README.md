# CampusVoice — Student Feedback Management Platform

CampusVoice is a university student feedback management and academic analytics frontend built with **Vite**, **Vanilla JavaScript (ES6+)**, **HTML5**, **CSS3**, **Chart.js**, and **Lucide** icons.

## Features

- **Overview Dashboard**: Live KPI cards, 4 Chart.js visualizations (submissions over time, rating distribution, course-wise volume, teacher-wise ratings), and a searchable/filterable recent feedback table.
- **Feedback Management**: Full feedback directory with student ID & course search, rating/status/date-range filters, sortable columns, pagination, detail modal, edit modal, and delete confirmation.
- **Submit Feedback**: Validated student feedback form with interactive 1–5 star rating, character counter, course-to-instructor suggestion, and instant synchronization across all views.
- **Analytics**: Dedicated analytics view with date-range presets (`All Time`, `Last 30/60/90 Days`, `Custom Range`) derived from the central dataset.
- **Courses & Teachers**: Course catalog CRUD (add, edit, delete) and searchable faculty directory with derived feedback counts and average ratings.
- **Settings**: Administrator profile, light/dark theme toggle, table density, pagination size, notification preferences, and one-click demo data reset.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Environment Configuration

Copy `.env.example` to `.env` if needed (`.env` is already configured for local mock mode):

```ini
VITE_APP_NAME=CampusVoice
VITE_USE_MOCK_DATA=true
VITE_API_BASE_URL=http://localhost:3000/api
```

> **Security Note:** Only non-sensitive public configuration should use the `VITE_` prefix. Never store AWS keys, database credentials, or private tokens in frontend environment variables.

### Development Server

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
canaryOps/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/     # Sidebar, Header, StatCard, DataTable, Modal, Toast, Pagination, StarRating
│   ├── data/           # Stable initial mock dataset (32 feedback records, 8 courses, 10 teachers)
│   ├── pages/          # Overview, Feedback Management, Submit Feedback, Analytics, Courses, Teachers, Settings
│   ├── services/       # Centralized API client, mock persistence, and derived analytics
│   ├── styles/         # Modular CSS architecture (variables, global, layout, components, responsive)
│   ├── utils/          # Formatting, validation, and localStorage helpers
│   └── main.js         # Hash router, environment validation, and application shell
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```
