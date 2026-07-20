# ⚙️ Local Shield - Backend Services

The Node.js and Express backend serves as the core data processing and real-time communication hub for the Local Shield ecosystem. It handles RESTful API requests from both the mobile app and the web dashboard, manages real-time WebSocket connections for emergency alerts, and interfaces with a MongoDB database using Mongoose.

## 🛠️ Technology Stack
- **Runtime Environment**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Local or Atlas)
- **ODM**: Mongoose
- **Real-Time Engine**: Socket.io
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs
- **Logging/Monitoring**: Morgan, Winston (configurable)

## 📁 Directory Structure
- `/src/models/` - Mongoose database schemas (User, SOSAlert, Post, VerificationRequest, etc.)
- `/src/controllers/` - Request handlers implementing core business logic.
- `/src/routes/` - Express route definitions mapping URLs to controllers.
- `/src/middleware/` - Custom middleware for JWT validation, role-based access control (RBAC), and error handling.
- `/src/config/` - Database connection and environment configurations.

## 🗄️ Database Schemas Overview
- **User**: Stores authentication details, role (`resident`, `authority`, `admin`), and current geospatial location.
- **SOSAlert**: Tracks emergency broadcasts, including the sender's location, the assigned responding authority, and resolution status.
- **Neighborhood**: Defines geofenced boundaries using GeoJSON polygons.
- **AuthorityVerificationRequest**: Workflow model for tracking ID submissions by aspiring authorities.

## 🔌 API Endpoints
*Note: This is a high-level summary. Most endpoints require a valid `Bearer <token>` in the Authorization header.*

### Authentication & Users
- `POST /api/auth/register` - Register a new resident account.
- `POST /api/auth/login` - Authenticate and retrieve JWT.
- `GET /api/users/me` - Retrieve current user profile.

### SOS & Emergencies
- `POST /api/sos` - Trigger a new SOS alert (Requires location coordinates).
- `PATCH /api/sos/:id/acknowledge` - Authority acknowledges and responds to the alert.
- `PATCH /api/sos/:id/resolve` - Close the active emergency.

### Community & Moderation
- `POST /api/posts` - Create a community bulletin post.
- `POST /api/moderation/report` - Report a user or post for violating community guidelines.
- `GET /api/verifications` - (Admin only) List all pending verification requests.

## 📡 WebSocket Events (Socket.io)
The server listens on the main port for socket connections to handle live emergencies.
- **Emitted by Client**:
  - `join_room` (Payload: `{ userId, role }`): Registers the client for relevant updates.
  - `trigger_sos` (Payload: `{ coordinates, type }`): Instantly broadcasts an emergency.
- **Emitted by Server**:
  - `sos_broadcast`: Sent to all active Authorities within a calculated radius of the incident.
  - `sos_acknowledged`: Notifies the resident that help is on the way.

## ⚙️ Setup & Environment Configuration

Create a `.env` file in the root of the `Backend` directory:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGO_URI=mongodb://localhost:27017/localshield

# Security
JWT_SECRET=generate_a_strong_random_secret_string_here
JWT_EXPIRE=30d
```

### Running the Server
```bash
npm install
npm run dev # Starts the server with nodemon for hot-reloading
```
