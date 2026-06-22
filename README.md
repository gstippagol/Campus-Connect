# Campus Connect

**AI-Powered Smart Lost & Found Portal** — A modern MERN stack community platform for colleges, universities, and campuses.

## Overview

Campus Connect combines social-media-style community features with AI-powered ownership verification, secure encrypted hidden details, real-time messaging, and a comprehensive Super Admin dashboard.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Redux Toolkit, Tailwind CSS, Framer Motion, Chart.js, Socket.io Client |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, Socket.io |
| AI | OpenAI API (GPT-4o-mini) |
| Storage | Cloudinary (images) |
| Email | Nodemailer |

## Project Structure

```
campus-connect/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── config/         # DB, Cloudinary
│       ├── models/         # Mongoose schemas (12 collections)
│       ├── controllers/    # Route handlers
│       ├── routes/         # API routes
│       ├── middleware/     # Auth, upload, validation, audit
│       ├── services/       # AI verification, notifications
│       ├── sockets/          # Socket.io real-time
│       └── utils/            # Encryption, JWT, email
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── components/     # UI components
│       ├── pages/          # Route pages
│       ├── store/          # Redux slices
│       ├── services/       # API client
│       └── context/        # Theme provider
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- Cloudinary account
- OpenAI API key (optional, fallback scoring available)

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Create Super Admin

```bash
curl -X POST http://localhost:5000/api/admin/setup \
  -H "Content-Type: application/json" \
  -d '{"name":"Super Admin","email":"admin@campusconnect.edu","password":"admin123456"}'
```

## Environment Variables

### Backend (.env)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `ENCRYPTION_KEY` | AES-256 encryption key for hidden details |
| `OPENAI_API_KEY` | OpenAI API key for AI verification |
| `CLOUDINARY_*` | Cloudinary credentials |
| `SMTP_*` | Email service credentials |
| `CLIENT_URL` | Frontend URL (http://localhost:5173) |
| `ALLOWED_EMAIL_DOMAINS` | Comma-separated institutional domains |
| `AI_MATCH_THRESHOLD` | Default AI match threshold (80) |

### Frontend (.env)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL |
| `VITE_SOCKET_URL` | Socket.io server URL |

## API Endpoints

### Authentication
- `POST /api/auth/register` — Register with institutional email
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `POST /api/auth/refresh-token` — Refresh JWT
- `GET /api/auth/verify-email/:token` — Email verification
- `POST /api/auth/forgot-password` — Password reset request
- `PUT /api/auth/reset-password/:token` — Reset password
- `PUT /api/auth/change-password` — Change password
- `GET /api/auth/me` — Get current user
- `PUT /api/auth/profile` — Update profile
- `POST /api/auth/avatar` — Upload avatar

### Lost Items
- `GET /api/lost-items` — List lost items
- `POST /api/lost-items` — Create lost report
- `GET /api/lost-items/:id` — Get item details
- `PUT /api/lost-items/:id` — Update item
- `DELETE /api/lost-items/:id` — Delete item

### Found Items
- `GET /api/found-items` — List found items
- `POST /api/found-items` — Create found report (with encrypted hidden details)
- `GET /api/found-items/:id` — Get item (hidden details excluded)

### Claims & AI Verification
- `POST /api/claims` — Start claim + AI verification session
- `POST /api/claims/session/:id/answer` — Submit verification answer
- `GET /api/claims` — User's claims

### Feed & Search
- `GET /api/feed` — Community feed with filters
- `GET /api/feed/search` — Global search

### Chat
- `GET /api/chats` — List conversations
- `GET /api/chats/:id` — Get chat messages
- `POST /api/chats/:id/messages` — Send message

### Dashboard
- `GET /api/dashboard/stats` — User dashboard stats
- `GET /api/dashboard/monthly-activity` — Activity charts
- `GET /api/dashboard/platform-stats` — Public platform stats

### Admin (`/api/admin`)
- `POST /api/admin/login` — Admin login
- `GET /api/admin/dashboard` — Analytics dashboard
- `GET /api/admin/users` — User management
- `GET /api/admin/claims` — Claim management
- `PATCH /api/admin/claims/:id/override` — Override AI decision
- `GET /api/admin/audit-logs` — Audit logs
- `GET /api/admin/ai-settings` — AI control center
- `PUT /api/admin/ai-settings/threshold` — Update match threshold
- `POST /api/admin/announcements` — Send campus announcement

## User Roles

1. **Student/User** — Report items, claim, chat
2. **Finder** — Report found items
3. **Claimant** — Claim found items
4. **Moderator Admin** — Manage users, claims, items
5. **Support Admin** — Handle support tickets
6. **Super Admin** — Full platform control

## AI Verification Flow

1. Finder submits found item with encrypted hidden details
2. Claimant clicks "Claim Item"
3. AI chatbot asks verification questions
4. Answers compared against encrypted data via OpenAI
5. Confidence score generated (threshold: 70-90%, default 80%)
6. If approved → secure chat unlocked
7. Admin can override any AI decision

## Security Features

- JWT + Refresh Token authentication
- AES-256-GCM encryption for hidden item details
- Institutional email domain validation
- Helmet, CORS, Rate Limiting
- Role-based access control
- Audit logging for all actions
- XSS/CSRF protection

## Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Deploy to Vercel with VITE_API_URL pointing to backend
```

### Backend → Render/Railway
```bash
cd backend
# Set environment variables in hosting dashboard
# Start command: npm start
```

### Database → MongoDB Atlas
Create a free cluster and add connection string to `MONGODB_URI`.

## License

MIT © 2026 Campus Connect
