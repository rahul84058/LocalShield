# 💻 Local Shield - Web Dashboard

The Web Dashboard is a secure, high-performance portal built for Local Shield Authorities and System Administrators. It provides a bird's-eye view of community safety, allowing operators to monitor live emergencies, manage user permissions, and maintain platform integrity.

## 🛠️ Technology Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Vanilla CSS with a comprehensive custom Design System (Glassmorphism & Dark Mode)
- **Icons**: Lucide React
- **Mapping**: Leaflet.js / React-Leaflet
- **State Management**: React Hooks (Context/State)
- **Routing**: Client-side state routing (or React Router)

## ✨ Core Features & Pages

### 1. Live Dashboard (`/dashboard`)
The command center. Features real-time statistics (Active Alerts, Total Residents, System Status) and a live console feed of ongoing SOS alerts with their geospatial coordinates and responding officer assignments.

### 2. Geofence Management (`/geofences`)
An interactive mapping tool that allows Administrators to draw, edit, and define neighborhood boundaries using GeoJSON polygons. These geofences dictate how SOS alerts are routed and localized.

### 3. Authority Verification (`/verifications`)
A secure vetting interface. When a user requests to become an Authority, they upload official credentials. Administrators use this page to view the submitted documents and Approve or Reject the application.

### 4. Content Moderation (`/moderation`)
A dedicated queue for reviewing reports filed by community members against inappropriate posts or suspicious users, ensuring the platform remains a safe space.

### 5. Analytics (`/analytics`)
Data visualization providing insights into community engagement metrics, emergency response times, and platform growth over time.

## 🎨 Design System
The application utilizes a custom-built, highly premium CSS design system defined in `index.css`. 
- **Glassmorphism**: Extensive use of semi-transparent backgrounds, blur effects (`backdrop-filter`), and soft shadows to create a deep, layered UI.
- **Dynamic Theming**: Built-in support for light and dark modes via CSS variables (`--bg-primary`, `--color-text-strong`).
- **Responsive Layout**: A CSS Grid-based application shell that locks to `100vh` on desktop for a true "software" feel, while remaining accessible on smaller screens.

## ⚙️ Setup & Development

### Prerequisites
- Ensure the **Backend API** is running, as the dashboard relies on it for data and WebSocket connections.

### Installation
```bash
npm install
```

### Running Locally
```bash
npm run dev
```
The application will be served by Vite, typically accessible at `http://localhost:5173`.
