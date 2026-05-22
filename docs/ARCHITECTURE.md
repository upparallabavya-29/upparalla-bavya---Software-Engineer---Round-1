# Architecture Overview

## Stack
- Frontend: React 18, Vite, TailwindCSS
- Backend: Node.js, Express
- Database: MongoDB, Mongoose
- CI/CD: GitHub Actions

## System Design
- **Client**: Single Page Application with Context API state management.
- **API Gateway / Proxy**: Nginx reverse proxy.
- **Stateless Backend**: REST API, horizontal scaling supported.
- **Data Persistence**: Replica set MongoDB for high availability.
- **Authentication**: JWT tokens stored securely.

## Communication
- REST over HTTPS.
