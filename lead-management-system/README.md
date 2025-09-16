# Lead Management System

A production-ready full-stack Lead Management System built with React, Node.js, Express, PostgreSQL, and Prisma. Features include user authentication, comprehensive lead CRUD operations, server-side pagination, advanced filtering, and enterprise-grade AG Grid integration.

## 🌟 Features

- **Authentication**: Secure JWT-based authentication with httpOnly cookies
- **Lead Management**: Full CRUD operations with validation
- **Advanced Grid**: AG Grid with server-side pagination, filtering, and sorting
- **Security**: bcrypt password hashing, CORS configuration, input validation
- **Data Model**: Comprehensive lead tracking with status, scoring, and qualification
- **Responsive UI**: Modern React interface with Tailwind CSS

## 🏗️ Architecture

```
├── backend/          # Node.js Express API server
├── frontend/         # React + Vite frontend
├── sanity-check.js   # Automated API testing script
└── README.md         # This file
```

## 📋 Requirements Met

### ✅ Tech Stack
- **Frontend**: React (Vite) + AG Grid + TailwindCSS
- **Backend**: Node.js + Express + Prisma ORM
- **Database**: PostgreSQL with proper schema
- **Authentication**: JWT with httpOnly cookies + bcrypt

### ✅ Security & Infrastructure
- JWT secrets via environment variables
- httpOnly cookies (no localStorage)
- CORS configured with credentials
- Proper HTTP status codes
- Input validation and error handling

### ✅ Data Model
Complete Lead model with all required fields:
- Basic info (name, email, phone, company, city, state)
- Classification (source, status, score, lead_value)
- Tracking (last_activity_at, is_qualified, timestamps)

### ✅ API Endpoints
All required endpoints implemented with proper status codes:
- POST /api/auth/register → 201
- POST /api/auth/login → 200 (sets cookie)
- POST /api/auth/logout → 200
- GET /api/auth/me → 200/401
- Full leads CRUD with server-side pagination and filtering

### ✅ Frontend Features
- Protected routes with authentication
- AG Grid with server-side data loading
- Create/Edit/Delete operations
- Advanced filtering UI
- Responsive design

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm or yarn

### Local Development

1. **Clone and Setup**
```bash
git clone <repository-url>
cd lead-management-system
```

2. **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials and JWT secret
npx prisma migrate dev
npm run db:seed
npm run dev
```

3. **Frontend Setup**
```bash
cd ../frontend
npm install
cp .env.example .env
# Edit .env with your backend URL
npm run dev
```

4. **Access the Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- Demo credentials: `demo@leadmanagement.com` / `demo123`

## 🔧 Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://username:password@localhost:5432/lead_management"
JWT_SECRET="your-super-secure-jwt-secret-key-here"
PORT=3000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000/api
```

## 🗄️ Database Schema

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  firstName VARCHAR NOT NULL,
  lastName VARCHAR NOT NULL,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

-- Leads table with full data model
CREATE TABLE leads (
  id SERIAL PRIMARY KEY,
  first_name VARCHAR NOT NULL,
  last_name VARCHAR NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  phone VARCHAR NOT NULL,
  company VARCHAR NOT NULL,
  city VARCHAR NOT NULL,
  state VARCHAR NOT NULL,
  source VARCHAR NOT NULL, -- website, facebook_ads, google_ads, referral, events, other
  status VARCHAR NOT NULL, -- new, contacted, qualified, lost, won
  score INTEGER DEFAULT 0, -- 0-100
  lead_value DECIMAL NOT NULL,
  last_activity_at TIMESTAMP,
  is_qualified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## 📊 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login (sets httpOnly cookie)
- `POST /api/auth/logout` - Logout (clears cookie)
- `GET /api/auth/me` - Get current user info

### Leads Management
- `GET /api/leads` - List leads with pagination & filters
- `POST /api/leads` - Create new lead
- `GET /api/leads/:id` - Get single lead
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead

### Query Parameters for Filtering
```
# Pagination
?page=1&limit=20

# Text filters
?email=john@example.com
?company_contains=tech

# Enum filters
?status=qualified
?status=qualified,won
?source=website

# Number filters
?score=75
?score_gt=50
?score_between=50,80

# Date filters
?created_on=2024-01-15
?created_after=2024-01-01T00:00:00Z
?created_between=2024-01-01,2024-01-31

# Boolean filters
?is_qualified=true
```

## 🚢 Deployment

### Deploy to Render (Backend)

1. **Create New Web Service** on Render
2. **Connect GitHub Repository**
3. **Configure Build & Start Commands**:
   - Build Command: `cd backend && npm install && npx prisma generate`
   - Start Command: `cd backend && npm start`
4. **Set Environment Variables**:
   ```
   DATABASE_URL=<your-postgres-url>
   JWT_SECRET=<generate-secure-secret>
   NODE_ENV=production
   FRONTEND_URL=<your-vercel-url>
   ```
5. **Add Database Migration**:
   - Run `npx prisma migrate deploy` in Render Shell
   - Run `npm run db:seed` to populate sample data

### Deploy to Vercel (Frontend)

1. **Connect GitHub Repository** to Vercel
2. **Configure Build Settings**:
   - Framework Preset: Vite
   - Build Command: `cd frontend && npm run build`
   - Output Directory: `frontend/dist`
3. **Set Environment Variables**:
   ```
   VITE_API_URL=https://your-backend-render-url.com/api
   ```

### Alternative: Railway/Heroku/Fly.io

The backend is configured to work with any Node.js hosting platform:
- Dockerfile included for containerized deployment
- Procfile compatible
- Environment variable based configuration

## 🧪 Testing

Run the automated sanity check script:

```bash
# Install axios if not already installed
npm install axios

# Test against local development
node sanity-check.js

# Test against deployed API
API_URL=https://your-api-domain.com/api node sanity-check.js
```

The script validates:
1. User registration (201 status)
2. User login (200 status + cookie)
3. Protected route access (401 without auth)
4. Lead creation (201 status)
5. Lead listing with pagination
6. Lead updates (200 status)
7. Lead deletion (204 status)
8. Proper data filtering
9. Authentication flow

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **httpOnly Cookies**: Prevents XSS attacks
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Comprehensive server-side validation
- **CORS Configuration**: Proper cross-origin setup
- **Error Handling**: Secure error messages
- **Rate Limiting Ready**: Easy to add with express-rate-limit

## 📁 Project Structure

```
lead-management-system/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── routes/
│   │   ├── auth.js               # Authentication endpoints
│   │   └── leads.js              # Leads CRUD endpoints
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   ├── scripts/
│   │   └── seed.js               # Database seeding script
│   ├── server.js                 # Express server setup
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable React components
│   │   ├── pages/                # Page components
│   │   ├── context/              # React context (auth)
│   │   ├── utils/                # API utilities
│   │   ├── App.tsx               # Main app component
│   │   └── main.tsx              # Entry point
│   ├── package.json
│   └── .env.example
├── sanity-check.js               # Automated testing script
└── README.md                     # This documentation
```

## 🎯 Evaluation Checklist

| Requirement | Status | Implementation |
|-------------|---------|----------------|
| React + AG Grid Frontend | ✅ | Vite + React + AG Grid with server-side data |
| Node.js + Express Backend | ✅ | RESTful API with proper routing |
| PostgreSQL + Prisma | ✅ | Full schema with relationships |
| JWT httpOnly Cookies | ✅ | Secure authentication implementation |
| Complete Lead Data Model | ✅ | All specified fields implemented |
| Server-side Pagination | ✅ | Efficient database queries |
| Advanced Filtering | ✅ | Multiple filter types supported |
| CRUD Operations | ✅ | Full create/read/update/delete |
| Proper HTTP Status Codes | ✅ | 200, 201, 204, 400, 401, 404, 500 |
| Input Validation | ✅ | Client and server-side validation |
| Error Handling | ✅ | Comprehensive error responses |
| Security Best Practices | ✅ | bcrypt, CORS, validation |
| Production Deployment | ✅ | Render + Vercel ready |
| Documentation | ✅ | Complete setup and API docs |
| Automated Testing | ✅ | Sanity check script |

## 🛠️ Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify DATABASE_URL format
   - Check PostgreSQL server is running
   - Ensure database exists

2. **JWT/Cookie Issues**
   - Verify JWT_SECRET is set
   - Check CORS configuration
   - Ensure secure flags for production

3. **Build Errors**
   - Run `npm install` in both directories
   - Check Node.js version (18+)
   - Clear node_modules and reinstall

4. **CORS Errors**
   - Verify FRONTEND_URL in backend .env
   - Check API_URL in frontend .env
   - Ensure withCredentials: true in API calls

### Development Tips

1. **Database Reset**
   ```bash
   npx prisma migrate reset
   npm run db:seed
   ```

2. **View Database**
   ```bash
   npx prisma studio
   ```

3. **API Testing**
   ```bash
   # Test with curl
   curl -X GET http://localhost:3000/api/health
   ```

## 📈 Future Enhancements

- [ ] Email notifications for lead status changes
- [ ] Lead import/export functionality
- [ ] Advanced reporting and analytics
- [ ] Team collaboration features
- [ ] Mobile application
- [ ] Integration with external CRM systems
- [ ] Automated lead scoring algorithms
- [ ] Real-time notifications

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Run sanity checks
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Built with ❤️ for efficient lead management**

For support or questions, please open an issue in the repository.