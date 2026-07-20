# 🛡️ Local Shield - Community Safety Platform

Local Shield is a comprehensive, full-stack platform designed to bridge the gap between residents and local authorities. By leveraging real-time geolocation, web sockets, and a robust verification system, Local Shield empowers neighborhoods to respond to emergencies instantly, moderate community content, and stay informed about local geofenced zones.

## 🏗️ System Architecture

The platform operates on a three-tier architecture using the MERN stack alongside a React Native mobile application:

```mermaid
graph TD
    Client_Mobile[Mobile App - Residents] -->|REST / Socket.io| API[Node.js Backend API]
    Client_Web[Web Dashboard - Authorities] -->|REST / Socket.io| API
    API --> DB[(MongoDB Database)]
```

### 1. Backend (Node.js, Express, MongoDB, Socket.io)
The central nervous system of the platform. It handles data persistence, JWT authentication, and real-time bidirectional communication. When a resident triggers an SOS, the backend instantly calculates the nearest verified authorities and broadcasts the alert.

### 2. Web Dashboard (React, Vite)
A command center for verified Authorities and System Administrators. It provides a sprawling, interactive interface to monitor live alerts on a map, review pending identity verifications, manage users, and handle community moderation reports.

### 3. Mobile Application (React Native, Expo)
The end-user application for community residents. It is optimized for speed and reliability, allowing users to trigger SOS alerts with a single tap, view active community geofences, and participate in community discussions.

---

## 🚀 Getting Started

Follow these instructions to get the entire platform running on your local machine for development and testing.

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: A running local instance (`mongodb://localhost:27017`) or an Atlas cluster URL.
- **Expo CLI**: For running the mobile application.

### Installation & Execution

You will need to open three separate terminal windows to run the full stack simultaneously.

#### Terminal 1: Backend Services
```bash
cd Backend
npm install
# Create your .env file here (see Backend/README.md for details)
npm run dev
```

#### Terminal 2: Web Dashboard
```bash
cd Web
npm install
npm run dev
```

#### Terminal 3: Mobile Application
```bash
cd Mobile
npm install
npx expo start
# Press 'i' to launch the iOS Simulator or 'a' for the Android Emulator
```

---

## 🔐 Security & Verification
Trust is the core of Local Shield. The platform implements a strict verification pipeline for Authorities (e.g., Police, EMTs, Neighborhood Watch Leaders). 
1. An authority registers via the mobile or web app.
2. They submit an official ID document link via the verification endpoint.
3. An Administrator reviews the document in the Web Dashboard.
4. Upon approval, the user's role is elevated to `authority`, granting them access to receive SOS broadcasts and moderate content.

## 📄 License
This project is licensed under the MIT License.
