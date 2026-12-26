# Production Deployment Guide
## Task Manager RBAC

---

## Prerequisites

- Node.js 18+ (LTS)
- MongoDB 6.0+ (Atlas or self-hosted)
- Git

---

## Option 1: Local / VPS Deployment (Recommended)

### Step 1 — Clone the Repository

```bash
git clone https://github.com/upparallabavya-29/upparalla-bavya---Software-Engineer---Round-1.git
cd upparalla-bavya---Software-Engineer---Round-1
```

### Step 2 — Backend Setup

```bash
cd backend
npm install --omit=dev

# Create production .env
cp .env.example .env
```

Edit `.env` with production values:
```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/task_manager_rbac?retryWrites=true&w=majority
JWT_SECRET=<generate-with: openssl rand -base64 48>
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<your own, 12+ characters>
```

> ⚠️ **Security:** `JWT_SECRET` must be at least 32 characters. Use `openssl rand -base64 48` to generate.

### Step 3 — Admin Account (First Time)

When the database is empty, the server creates the admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` on first start.

To change the password of an existing admin, set the new `ADMIN_PASSWORD` and run:

```bash
cd backend
npm run set-admin-password
```

For sample data on a **test** database, also set `DEMO_USER_PASSWORD` and run `npm run seed`. Seeding deletes all existing users, tasks and logs.

### Step 4 — Start Backend with PM2

```bash
npm install -g pm2

pm2 start server.js --name task-manager-api --node-args="--max-old-space-size=512"
pm2 save
pm2 startup  # Follow the displayed command to enable auto-restart
```

### Step 5 — Frontend Build

```bash
cd ../frontend
npm install
npm run build
# Output is in frontend/dist/
```

### Step 6 — Serve Frontend (Nginx Example)

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/task-manager/frontend/dist;
    index index.html;

    # React Router — serve index.html for all routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API calls to backend
    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## Option 2: Docker Deployment

### Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
RUN mkdir -p logs
EXPOSE 5000
CMD ["node", "server.js"]
```

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### docker-compose.yml

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    env_file:
      - ./backend/.env
    restart: unless-stopped
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    restart: unless-stopped
    depends_on:
      - backend

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

```bash
docker-compose up -d --build
```

---

## Option 3: Cloud Platforms

### Render.com (Free Tier Available)

**Backend:**
1. New Web Service → Connect GitHub repo
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add environment variables from `.env.example`

**Frontend:**
1. New Static Site → Connect same repo
2. Root directory: `frontend`
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add redirect rule: `/* → /index.html` (200)

---

### Railway.app

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login

# Deploy backend
cd backend
railway init
railway up

# Deploy frontend (as static)
cd ../frontend
npm run build
# Deploy dist/ to Netlify/Vercel
```

---

### Vercel (Frontend Only)

```bash
npm install -g vercel
cd frontend
vercel --prod
```

Add `vercel.json` for SPA routing:
```json
{
  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]
}
```

---

## MongoDB Atlas Setup

1. Create free cluster at https://cloud.mongodb.com
2. Add IP `0.0.0.0/0` to network access (or your server IP)
3. Create database user
4. Get connection string and set as `MONGO_URI`
5. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before the first start (see Step 3)

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | Yes | `development` | Environment mode |
| `PORT` | No | `5000` | Server port |
| `MONGO_URI` | **Yes** | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** | — | JWT signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiry duration |
| `FRONTEND_URL` | No | `http://localhost:5173` | CORS allowed origin |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate limit window (ms) |
| `RATE_LIMIT_MAX` | No | `100` | Max requests per window |
| `ADMIN_EMAIL` | No | `admin@taskmanager.com` | Admin account email |
| `ADMIN_PASSWORD` | First start | — | Admin password (min 12 chars) |
| `DEMO_USER_PASSWORD` | No | — | Creates the demo users when set (min 12 chars) |

---

## Health Check

```bash
curl http://localhost:5000/api/health
# Expected: {"success": true, "message": "Server is healthy", ...}
```

---

## PM2 Useful Commands

```bash
pm2 list                    # View all processes
pm2 logs task-manager-api   # Stream logs
pm2 restart task-manager-api
pm2 stop task-manager-api
pm2 monit                   # Real-time monitoring
```

---

## Post-Deployment Checklist

- [ ] `NODE_ENV=production` is set
- [ ] Strong `JWT_SECRET` (32+ chars) is configured
- [ ] `.env` is never committed to Git
- [ ] MongoDB IP whitelist is configured
- [ ] Logs directory is writable
- [ ] HTTPS is configured (via Nginx/Cloudflare)
- [ ] Rate limiting is active
- [ ] Seed data loaded (optional)
- [ ] Health endpoint returns 200
