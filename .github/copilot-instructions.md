# Jasper Studio Web - Development Instructions

## Project Overview
Web-based JasperReports Studio alternative built with Node.js + Express backend and React frontend.

## Architecture
- **Backend**: Node.js 18+, Express, In-Memory Store, JWT Auth, Swagger API docs
- **Frontend**: React 18, Vite, React Query, Tailwind CSS
- **Development**: Local environment, no Docker or external services required

## Key Features Implemented
- ✅ User authentication (register/login)
- ✅ JWT-based authorization
- ✅ Report management (CRUD)
- ✅ Data source configuration
- ✅ Report scheduling with cron
- ✅ RESTful API with Swagger documentation
- ✅ Modern React UI with Tailwind CSS
- ✅ Local development ready

## Development Workflow

### Setup
1. Install dependencies: `npm install` (root) installs workspaces
2. Create `.env` in backend directory (copy from `.env.example`)
3. Create `.env` in frontend directory (copy from `.env.example`)

### Running Locally
```bash
npm run dev              # Start both backend and frontend
npm run backend         # Backend only
npm run frontend        # Frontend only
```

### Key Endpoints
- Backend API: `http://localhost:5000`
- Swagger Docs: `http://localhost:5000/api-docs`
- Frontend: `http://localhost:3000`

## Important Notes for Development

### Data Storage
- Development uses in-memory store (resets on server restart)
- Perfect for testing and local development
- For production, configure PostgreSQL

### Database Schema
Tables are managed in `backend/src/utils/datastore.js`:
- Users (with JWT authentication)
- Reports (JRXML storage)
- Data Sources (connection configs)
- Schedules (cron-based automation)

### JasperReports Integration
The current setup is a foundation. To integrate actual JasperReports:
1. Install JasperReports CLI or library
2. Create service layer for report compilation
3. Implement JRXML validation and processing
4. Add export functionality for PDF/Excel/HTML

### Authentication
- JWT tokens stored in localStorage (frontend)
- Tokens expire after 24 hours
- Middleware validates tokens on protected routes

### Styling
- Tailwind CSS configured with Vite
- PostCSS preprocessor included
- Main styles in `frontend/src/index.css`

## Useful Commands

```bash
# Root level
npm run dev              # Full stack dev
npm run build           # Build both projects

# Backend
cd backend
npm run dev             # Watch mode with nodemon
npm run start           # Direct start

# Frontend  
cd frontend
npm run dev             # Vite dev server
npm run build           # Build for production
```

## Common Issues & Solutions

### Port conflicts
```bash
lsof -i :5000          # Find process
kill -9 <PID>          # Kill process
```

### Data reset
- In-memory store resets on server restart
- This is normal for development
- For persistent data, use PostgreSQL

### Module not found
```bash
npm install -w backend
npm install -w frontend
```

## Development Phases

### Phase 1: Local Development (Current)
✅ User authentication
✅ Report management CRUD
✅ Data source configuration
✅ Scheduling structure
⏳ Visual report designer

### Phase 2: JasperReports Integration
- Implement JRXML parsing
- Add report compilation
- Implement PDF/Excel export
- Add report preview

### Phase 3: Production Deployment
- Configure PostgreSQL
- Set up Docker (optional)
- Deploy to cloud platform
- Set up CI/CD pipeline

## File Structure Reference
- Backend routes: `backend/src/routes/*.js`
- Backend middleware: `backend/src/middleware/*.js`
- Backend utils: `backend/src/utils/*.js`
- Frontend pages: `frontend/src/pages/*.jsx`
- Frontend components: `frontend/src/components/*.jsx`
- Frontend API client: `frontend/src/services/api.js`

## Environment Variables
See `.env.example` files in backend and frontend directories for required variables.

## Production Deployment (Future)
- Configure PostgreSQL database
- Set up Docker containers (docker-compose.yml ready)
- Deploy to AWS/GCP/Azure
- Enable HTTPS and security headers
- Set up monitoring and logging

## Next Development Steps
1. Implement visual JRXML editor component
2. Add file upload for JRXML templates
3. Integrate JasperReports CLI/API
4. Implement report preview/rendering
5. Add user profile management
6. Implement report sharing/permissions
7. Add email notifications for schedules
8. Create comprehensive test suite

