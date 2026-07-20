# 📱 Local Shield - Mobile Application

The Mobile Application is the front-line interface for Local Shield residents and active authorities on patrol. Built with React Native and Expo, it provides immediate access to emergency services, community interaction, and real-time location awareness.

## 🛠️ Technology Stack
- **Framework**: React Native
- **Toolchain**: Expo
- **Routing**: Expo Router (File-based routing)
- **Styling**: React Native StyleSheet with custom premium theming
- **Real-Time Engine**: Socket.io-client
- **Maps**: react-native-maps
- **Icons**: Lucide React Native / Expo Vector Icons

## ✨ Core Features

### 🚨 Instant SOS Trigger
The most critical feature of the app. A prominent SOS button allows residents to instantly broadcast their exact GPS coordinates to all verified authorities within their geofenced area. The app maintains a persistent WebSocket connection to ensure sub-second delivery.

### 📍 Live Geofencing & Mapping
Utilizes the device's native location services to display the user on an interactive map, overlaying the active neighborhood geofences so residents know exactly what community zone they are currently in.

### 🛡️ Authority Verification Flow
Residents who wish to become verified authorities (e.g., Neighborhood Watch, EMTs) can use the app to securely upload pictures of their official ID documents. These are sent directly to the Web Dashboard for Administrator review.

### 💬 Community Feed
A hyper-local social feed where residents can post updates, report suspicious activity, and communicate with their neighbors.

## 📱 App Architecture & Screens
Using Expo Router, the application is divided into seamless, tab-based navigation:
- `/app/(tabs)/index` - The Home Screen (SOS Button & Map)
- `/app/(tabs)/feed` - Community Discussion Board
- `/app/(tabs)/profile` - User Settings & Verification Status
- `/app/_layout` - Global providers (Authentication, Socket.io, Theme)

## ⚙️ Setup & Development

### Prerequisites
- Node.js installed on your machine.
- Expo Go app installed on your physical iOS or Android device (optional, but recommended for testing native features like Location).
- The Backend API must be running to handle authentication and sockets.

### Installation
```bash
npm install
```

### Running Locally
```bash
npx expo start
```
From the Expo CLI menu, you can:
- Press `i` to launch the app on an iOS Simulator.
- Press `a` to launch the app on an Android Emulator.
- Scan the QR code with your phone's camera (iOS) or the Expo Go app (Android) to test on a physical device.

### Permissions Required
The application requires the following native permissions to function correctly:
- **Location**: To broadcast coordinates during an SOS alert.
- **Camera/Photo Library**: To upload documents during the Authority Verification process.
