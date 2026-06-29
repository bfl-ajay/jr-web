# Jasper Studio Web 🚀

A **web-based JasperReports Studio alternative** built with Node.js, Express, React, and Tailwind CSS. This solution provides a modern, user-friendly interface for designing, managing, and scheduling JasperReports without needing the desktop IDE.

## Features ✨

- **Visual Report Designer** - Drag-and-drop interface for building JRXML reports
- **User Management** - JWT-based authentication and role-based access control
- **Data Source Configuration** - Connect to multiple databases (MySQL, PostgreSQL, SQLite, etc.)
- **Report Preview & Export** - Generate reports in PDF, Excel, HTML, CSV formats
- **Report Scheduling** - Schedule recurring report generation with cron expressions
- **API Documentation** - Swagger/OpenAPI documentation for all endpoints
- **Modern UI** - Built with React and Tailwind CSS
- **Local Development** - Simple Node.js setup, no external dependencies required

## Project Structure 📁

```
RT_JSPR/
├── backend/                 # Node.js Express server
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── middleware/     # Express middleware
│   │   ├── utils/          # Utilities & data store
│   │   └── index.js        # Main server file
│   ├── package.json
│   ├── .env.example
│   └── .env
├── frontend/               # React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API services
│   │   └── App.jsx        # Root component
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   ├── .env.example
│   └── .env
├── .github/
│   └── copilot-instructions.md
├── .vscode/
│   ├── launch.json
│   ├── tasks.json
│   └── settings.json
├── docker-compose.yml      # Future: For production deployment
├── package.json
└── README.md
```

## Tech Stack 🛠️

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Data Store**: In-Memory (development), PostgreSQL-ready for production
- **Authentication**: JWT with bcryptjs
- **API Documentation**: Swagger/OpenAPI
- **Password Hashing**: bcryptjs

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **State Management**: React Query
- **Routing**: React Router v6
- **Styling**: Tailwind CSS + PostCSS
- **HTTP Client**: Axios

### Development
- **No external services required** - Everything runs locally
- **Hot Module Reloading** - Vite + Nodemon
- **Mock Data Store** - In-memory database for quick development

## Installation & Setup 🚀

### Prerequisites
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** 9+ (comes with Node.js)
- **Git**

### Quick Start (Single Command)

```bash
# From the root directory
npm install    # Install all dependencies for backend and frontend
npm run dev    # Start both backend (5000) and frontend (3000)
```

### Step-by-Step Setup

#### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
```

Backend will start on **http://localhost:5000**
- API Base: `http://localhost:5000/api`
- Swagger Docs: `http://localhost:5000/api-docs`

#### 2. Frontend Setup (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```

Frontend will start on **http://localhost:3000**

#### 3. Access the Application

- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:5000/api-docs

## Configuration 🔧

### Backend Environment (.env)

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=dev-secret-key-change-in-production
DB_PATH=./data/jasper.db
```

**Note**: Data is stored in memory during development. For persistent storage, configure PostgreSQL in production.

### Frontend Environment (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

## API Endpoints 📡

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Reports
- `GET /api/reports` - Get all reports
- `GET /api/reports/:id` - Get specific report
- `POST /api/reports` - Create report
- `PUT /api/reports/:id` - Update report
- `DELETE /api/reports/:id` - Delete report

### Data Sources
- `GET /api/datasources` - Get all data sources
- `POST /api/datasources` - Create data source
- `PUT /api/datasources/:id` - Update data source
- `DELETE /api/datasources/:id` - Delete data source

### Schedules
- `GET /api/schedules` - Get all schedules
- `POST /api/schedules` - Create schedule
- `PUT /api/schedules/:id` - Update schedule
- `DELETE /api/schedules/:id` - Delete schedule

### Users
- `GET /api/users/profile` - Get user profile

### Health
- `GET /api/health` - Check API status

## Usage Guide 💡

### 1. Register/Login
```
Username: testuser
Email: test@example.com
Password: password123
```

JWT token is automatically stored in localStorage and sent with each API request.

### 2. Create Data Source
1. Navigate to "Data Sources"
2. Click "Add Data Source"
3. Enter connection details (type, host, port, database, credentials)
4. Test connection

### 3. Design Report
1. Go to "Reports"
2. Click "Create Report"
3. Enter report name and description
4. Design report layout using the editor
5. Add data source bindings

### 4. Preview & Export
1. Open created report
2. Add parameters/filters
3. Click "Generate"
4. Export to: PDF, Excel, HTML, CSV

### 5. Schedule Reports
1. Go to "Schedules"
2. Select report to schedule
3. Set cron expression (e.g., `0 9 * * MON` - 9 AM Monday)
4. Choose export format
5. Set recipient emails
6. Enable schedule

## Development Scripts 📝

### Root Level
```bash
npm run dev              # Start both backend and frontend
npm run build           # Build both projects
npm run backend         # Run backend only (terminal 1)
npm run frontend        # Run frontend only (terminal 2)
```

### Backend Only
```bash
cd backend

npm run dev             # Start with hot reload (nodemon)
npm run start           # Direct start (production-like)
```

### Frontend Only
```bash
cd frontend

npm run dev             # Start Vite dev server with hot reload
npm run build           # Build for production
npm run preview         # Preview production build locally
```

## File Structure Details 📂

### Backend (`/backend/src`)
```
routes/          - API endpoint handlers
├── auth.js      - Authentication endpoints
├── reports.js   - Report CRUD operations
├── datasources.js - Data source management
├── users.js     - User profile
└── schedules.js - Schedule management

middleware/
└── auth.js      - JWT verification middleware

utils/
├── database.js  - In-memory data store
├── auth.js      - Auth utilities (hashing, token generation)
└── datastore.js - Simple SQL pattern matching

index.js        - Express app setup & server start
```

### Frontend (`/frontend/src`)
```
pages/
├── Login.jsx    - Authentication page
└── Dashboard.jsx - Main dashboard

components/
└── Navigation.jsx - Top navbar

services/
└── api.js       - Axios API client with interceptors

hooks/
└── useReports.js - React Query hooks for reports

App.jsx         - Main app component with routing
main.jsx        - React entry point
index.css       - Tailwind + global styles
```

## Troubleshooting 🐛

### Port Already in Use
```bash
# macOS/Linux
lsof -i :5000           # Find process on port 5000
kill -9 <PID>           # Kill the process

# Windows (PowerShell)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### CORS Issues
Verify `VITE_API_URL` matches backend URL in frontend `.env`

### Data Not Persisting
- Data is in-memory, so it resets on server restart
- For persistent data, configure PostgreSQL in production

## Authentication 🔐

- JWT tokens are stored in localStorage
- Tokens expire after **24 hours**
- Change `JWT_SECRET` in `.env` for production
- Passwords are hashed with bcryptjs (salt rounds: 10)

## Performance Tips ⚡

1. **Development**: Both servers have hot reload enabled
2. **Build**: Frontend builds to `dist/` folder
3. **API**: All endpoints return JSON with standard structure
4. **Caching**: React Query caches API responses automatically

## Next Steps 🎯

### Phase 1: Local Development (Current)
✅ User authentication
✅ Report management
✅ Data source configuration
✅ Report scheduling structure
⏳ Visual report designer component

### Phase 2: JasperReports Integration
- [ ] Integrate JasperReports Java library
- [ ] Implement JRXML parsing & validation
- [ ] Add report preview functionality
- [ ] Implement PDF/Excel export

### Phase 3: Production Deployment
- [ ] Configure PostgreSQL database
- [ ] Set up Docker containers
- [ ] Deploy to AWS/GCP/Azure
- [ ] Set up CI/CD pipeline
- [ ] Enable HTTPS & security

## Integration with JasperReports 🔌

To add actual JasperReports functionality:

### Option A: CLI Integration (Recommended for quick start)
```javascript
// backend/src/services/reportService.js
const { exec } = require('child_process');

function generateReport(jrxmlPath, outputPath, format = 'pdf') {
  return new Promise((resolve, reject) => {
    exec(
      `jasperstarter process ${jrxmlPath} -o ${outputPath} -f ${format}`,
      (error, stdout, stderr) => {
        if (error) reject(error);
        else resolve(outputPath);
      }
    );
  });
}

module.exports = { generateReport };
```

### Option B: Java Microservice
- Deploy separate JasperReports Server
- Call via REST API from backend
- Manage reports server-side

### Option C: NPM Wrapper Library
- Use `jasper-reports` npm package
- Requires Java runtime on system

## Database (Production) 🗄️

### Current (Development - In-Memory)
Data is stored in memory and resets on restart. Perfect for local development.

### Future (PostgreSQL)
```sql
-- Users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR UNIQUE NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  role VARCHAR DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

-- Reports
CREATE TABLE reports (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT,
  jrxml TEXT NOT NULL,
  userId INTEGER REFERENCES users(id),
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

-- Data Sources
CREATE TABLE datasources (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  type VARCHAR NOT NULL,
  config JSON NOT NULL,
  userId INTEGER REFERENCES users(id),
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

-- Schedules
CREATE TABLE schedules (
  id SERIAL PRIMARY KEY,
  reportId INTEGER REFERENCES reports(id),
  cronExpression VARCHAR NOT NULL,
  exportFormat VARCHAR DEFAULT 'pdf',
  recipientEmails TEXT,
  enabled BOOLEAN DEFAULT true,
  userId INTEGER REFERENCES users(id),
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

## Security Best Practices 🔒

- [ ] Change `JWT_SECRET` in production
- [ ] Use HTTPS in production
- [ ] Validate all user inputs server-side
- [ ] Use environment variables for sensitive data
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Enable CORS only for trusted domains
- [ ] Keep dependencies updated

## Contributing 🤝

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License 📄

MIT License - See LICENSE file for details

## Support & Questions 💬

- Check the [API Documentation](http://localhost:5000/api-docs)
- Review code comments in `backend/src/` and `frontend/src/`
- Check GitHub issues for common problems

---

**Built with ❤️ for the JasperReports community**

**Status**: 🚧 Under Active Development | Local Dev Ready | Production Ready (Soon)
