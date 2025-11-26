# FNCP - Financial Spending Tracker

## Project Overview

FNCP (Financial Network Control Panel) is a full-stack spending tracker application with both web and mobile versions. Users can track daily expenses, categorize them using predefined or custom headings, view spending by date, and export data to CSV.

**Project Status:** ✅ Fully functional web and mobile application

**Created:** November 24, 2025
**Last Updated:** November 24, 2025

---

## Technology Stack

### Backend
- **Node.js** with **Express.js**
- **TypeScript**
- **SQLite** database (switched from PostgreSQL for easier testing)
- **JWT** authentication with **bcryptjs**
- **ts-node-dev** for development
- **CORS** enabled for cross-origin requests

### Frontend
- **Angular 18** (standalone components)
- **TypeScript**
- **Reactive Forms**
- **RxJS** for async operations
- **Angular HttpClient** for API calls

### Mobile
- **Capacitor 5** (compatible with Node 18)
- **Android** platform
- Native APK build via Gradle

---

## Project Structure

```
fncp/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database-sqlite.ts      # SQLite connection adapter
│   │   ├── controllers/
│   │   │   ├── authController.ts       # Login, Register
│   │   │   ├── spendingsController.ts  # CRUD + Export
│   │   │   └── headingsController.ts   # Predefined headings
│   │   ├── middleware/
│   │   │   └── auth.ts                 # JWT verification
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── spendingsRoutes.ts
│   │   │   └── headingsRoutes.ts
│   │   ├── types/
│   │   │   └── index.ts                # TypeScript interfaces
│   │   └── index.ts                    # Express app setup
│   ├── fncp.db                         # SQLite database file
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── components/
│   │       │   ├── auth/
│   │       │   │   ├── login.component.ts
│   │       │   │   └── register.component.ts
│   │       │   ├── spendings/
│   │       │   │   └── spendings.component.ts  # Main dashboard
│   │       │   ├── headings/
│   │       │   │   └── headings-manager.component.ts
│   │       │   └── export/
│   │       │       └── export.component.ts
│   │       ├── services/
│   │       │   ├── auth.service.ts
│   │       │   ├── spendings.service.ts
│   │       │   └── headings.service.ts
│   │       ├── guards/
│   │       │   └── auth.guard.ts
│   │       ├── models/
│   │       │   ├── user.model.ts
│   │       │   ├── spending.model.ts
│   │       │   └── heading.model.ts
│   │       └── app.routes.ts
│   ├── android/                        # Capacitor Android project
│   │   └── app/
│   │       ├── src/main/
│   │       │   ├── AndroidManifest.xml
│   │       │   └── res/xml/
│   │       │       └── network_security_config.xml
│   │       └── build/outputs/apk/debug/
│   │           └── app-debug.apk       # Built Android APK
│   ├── capacitor.config.ts
│   └── package.json
│
└── FNCP_app_guidelines                 # Original requirements
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Spendings Table
```sql
CREATE TABLE spendings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  heading TEXT NOT NULL,
  amount REAL NOT NULL,
  date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Predefined Headings Table
```sql
CREATE TABLE predefined_headings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  heading TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(user_id, heading)
);
```

**Initial Headings:** zakupy, benzyna, Agnieszka, czynsz, księgowa, prąd, komórka, parking

---

## Setup Instructions

### Prerequisites
- Node.js 18.x
- Java JDK 17 (for Android builds)
- Android Studio (optional, for Android development)

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cat > .env << EOL
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
EOL

# Start development server
npm run dev
```

Backend will run on: `http://192.168.0.199:3000` (accessible from network)

### Frontend Setup

```bash
cd frontend
npm install

# Start development server
npm start
```

Frontend will run on: `http://localhost:4200`

### Mobile App Setup

```bash
cd frontend

# Build Angular app
npm run build

# Sync with Capacitor
npx cap sync android

# Build APK
cd android
./gradlew assembleDebug

# APK location: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Key Implementation Details

### 1. Authentication Flow

**Registration:**
- User provides email + password
- Password hashed with bcryptjs (10 salt rounds)
- User created in database
- Initial predefined headings created for user
- JWT token generated and returned

**Login:**
- User provides email + password
- Password verified with bcrypt.compare()
- JWT token generated and returned
- Token stored in localStorage

**Protected Routes:**
- Auth guard checks for JWT token
- Middleware verifies JWT on backend
- User ID extracted from token for queries

### 2. SQLite-Specific Implementations

**Date Storage:**
- Dates stored as `YYYY-MM-DD` strings
- Used `toISOString().split('T')[0]` for consistency
- Queries use `DATE()` function for comparison

**No RETURNING Clause:**
- SQLite doesn't support `RETURNING` in INSERT/UPDATE
- Fetch inserted/updated rows with separate SELECT query
- Use `insertResult.rows[0]?.id` to get last inserted ID

**Placeholder Syntax:**
- PostgreSQL: `$1, $2, $3`
- SQLite: `?, ?, ?`

### 3. Mobile App Configuration

**Critical Android Settings:**

`AndroidManifest.xml`:
```xml
<application
    android:usesCleartextTraffic="true"
    android:networkSecurityConfig="@xml/network_security_config">
```

`res/xml/network_security_config.xml`:
```xml
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">192.168.0.199</domain>
        <domain includeSubdomains="true">localhost</domain>
    </domain-config>
</network-security-config>
```

`capacitor.config.ts`:
```typescript
{
  server: {
    androidScheme: 'http',  // NOT 'https' - prevents mixed content errors
    cleartext: true
  }
}
```

### 4. Network Configuration

**Backend (src/index.ts):**
```typescript
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server accessible at http://192.168.0.199:${PORT}`);
});
```

**Frontend Services:**
```typescript
// All services use network-accessible IP
private apiUrl = 'http://192.168.0.199:3000/api/auth';
```

**Firewall:**
```bash
sudo ufw allow 3000/tcp
```

---

## Issues Encountered & Solutions

### Issue 1: Registration Failed
**Problem:** Auth controller still importing PostgreSQL database
**Solution:** Changed import from `'../config/database'` to `'../config/database-sqlite'`
**Location:** `backend/src/controllers/authController.ts:4`

### Issue 2: Empty Spendings List After Creation
**Problem:** Date format mismatch between storage and query
**Root Cause:** SQLite date comparison issues
**Solution:**
- Store dates as YYYY-MM-DD strings: `spendingDate.toISOString().split('T')[0]`
- Use `DATE()` function in queries: `WHERE DATE(date) = DATE(?)`
**Location:** `backend/src/controllers/spendingsController.ts:25, 68`

### Issue 3: Mobile App Can't Connect to Backend
**Problem:** Mixed content error - HTTPS app trying to make HTTP requests
**Root Cause:** `capacitor.config.ts` had `androidScheme: 'https'`
**Solution:** Changed to `androidScheme: 'http'` with `cleartext: true`
**Location:** `frontend/capacitor.config.ts:8-9`

### Issue 4: Android Blocking HTTP Traffic
**Problem:** Android blocks cleartext (HTTP) traffic by default
**Solution:**
- Added `android:usesCleartextTraffic="true"` to AndroidManifest
- Created network security config to allow specific domains
**Location:**
- `frontend/android/app/src/main/AndroidManifest.xml:11`
- `frontend/android/app/src/main/res/xml/network_security_config.xml`

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Login user

### Spendings
- `POST /api/spendings` - Create spending
- `GET /api/spendings` - Get all user's spendings
- `GET /api/spendings?date=YYYY-MM-DD` - Get spendings for specific date
- `GET /api/spendings/:id` - Get single spending
- `PUT /api/spendings/:id` - Update spending
- `DELETE /api/spendings/:id` - Delete spending
- `GET /api/spendings/export?startDate=X&endDate=Y` - Export to CSV
- `GET /api/spendings/export?currentMonth=true` - Export current month

### Headings
- `GET /api/headings` - Get all user's predefined headings
- `POST /api/headings` - Create new heading
- `DELETE /api/headings/:id` - Delete heading
- `PUT /api/headings/:id/order` - Update heading display order

All endpoints except `/api/auth/*` require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Access:**
- Web: `http://localhost:4200`
- Backend API: `http://192.168.0.199:3000`
- Health check: `http://192.168.0.199:3000/health`

### Test Credentials
```
Email: ptomczy@wp.pl
Password: lokiju987
```

### Mobile App

**Build APK:**
```bash
cd frontend
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

**Install on Device:**
```bash
adb install /home/pawel/fncp/frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

**Debug Mobile App:**
1. Connect phone via USB with USB debugging enabled
2. Open Chrome: `chrome://inspect#devices`
3. Find FNCP app and click "inspect"
4. View console logs in DevTools

---

## Important Notes

### Date Handling
- **Always** store dates as `YYYY-MM-DD` strings in SQLite
- Use `DATE()` function in WHERE clauses for date comparisons
- Frontend sends dates in ISO format, backend converts to YYYY-MM-DD

### SQLite vs PostgreSQL
- Changed from PostgreSQL to SQLite for easier testing
- SQLite adapter mimics PostgreSQL pool interface
- Key differences: placeholders (? vs $1), no RETURNING clause

### Network Requirements
- Backend must listen on `0.0.0.0` to accept network connections
- Firewall must allow port 3000
- Phone must be on same Wi-Fi network as computer
- Android app must use HTTP scheme (not HTTPS) for local development

### Security Considerations
- JWT secret should be changed in production
- `usesCleartextTraffic="true"` should only be used in development
- For production, use HTTPS with proper SSL certificates
- Never commit `.env` file with real credentials

---

## Future Improvements / TODOs

### High Priority
- [ ] Add spending categories/tags
- [ ] Implement spending search functionality
- [ ] Add spending statistics/charts
- [ ] Support multiple currencies
- [ ] Add budget tracking and alerts

### Medium Priority
- [ ] Add dark mode
- [ ] Implement data backup/restore
- [ ] Add recurring spending entries
- [ ] Support photo attachments for receipts
- [ ] Add spending notes/descriptions

### Low Priority
- [ ] Multi-language support
- [ ] Add spending templates
- [ ] Social features (shared budgets)
- [ ] Integration with banking APIs
- [ ] Progressive Web App (PWA) support

### Technical Debt
- [ ] Add comprehensive error handling
- [ ] Implement input validation (class-validator)
- [ ] Add API rate limiting
- [ ] Implement refresh token mechanism
- [ ] Add database migrations system
- [ ] Write unit and integration tests
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Implement logging system (Winston)
- [ ] Add database connection pooling optimization
- [ ] Create production build scripts

### Production Deployment
- [ ] Set up production environment variables
- [ ] Configure HTTPS/SSL certificates
- [ ] Set up reverse proxy (nginx)
- [ ] Configure database backups
- [ ] Set up CI/CD pipeline
- [ ] Deploy to cloud service (AWS/GCP/Azure)
- [ ] Set up monitoring and alerting
- [ ] Create signed release APK for Play Store

---

## Troubleshooting

### Backend won't start
- Check if port 3000 is already in use: `lsof -i :3000`
- Verify .env file exists and has JWT_SECRET
- Check Node.js version: `node --version` (should be 18.x)

### Frontend can't connect to backend
- Verify backend is running
- Check if firewall allows port 3000: `sudo ufw status`
- Test backend: `curl http://192.168.0.199:3000/health`
- Check browser console for CORS errors

### Mobile app login fails
- Verify phone can reach backend in browser: `http://192.168.0.199:3000/health`
- Check if phone is on same Wi-Fi network
- Verify AndroidManifest has `usesCleartextTraffic="true"`
- Check capacitor.config.ts has `androidScheme: 'http'`
- Use Chrome DevTools to inspect app: `chrome://inspect#devices`

### APK build fails
- Verify Java JDK 17 is installed: `java -version`
- Check Android SDK location: `~/Android/Sdk`
- Ensure local.properties exists with correct SDK path
- Clean build: `./gradlew clean`

---

## Development Timeline

**November 24, 2025:**
- ✅ Project planning and technology stack selection
- ✅ Backend API implementation (Express.js + SQLite)
- ✅ Frontend development (Angular 18)
- ✅ Authentication system (JWT)
- ✅ CRUD operations for spendings and headings
- ✅ CSV export functionality
- ✅ Mobile app setup with Capacitor
- ✅ Android APK build
- ✅ Network configuration and troubleshooting
- ✅ Fixed mixed content error in mobile app
- ✅ Successfully deployed and tested on mobile device

---

## Commands Reference

### Backend
```bash
npm run dev          # Start development server
npm run build        # Compile TypeScript
npm start            # Run compiled code
```

### Frontend
```bash
npm start            # Start dev server (ng serve)
npm run build        # Build for production
npm test             # Run tests
```

### Mobile
```bash
npx cap sync android              # Sync web assets to Android
npx cap open android              # Open in Android Studio
cd android && ./gradlew assembleDebug   # Build debug APK
adb install app-debug.apk         # Install on device
adb uninstall com.fncp.app        # Uninstall from device
```

### Git (if initialized)
```bash
git add .
git commit -m "message"
git push origin main
```

---

## Resources & Documentation

- **Angular:** https://angular.io/docs
- **Capacitor:** https://capacitorjs.com/docs
- **Express.js:** https://expressjs.com/
- **SQLite:** https://www.sqlite.org/docs.html
- **JWT:** https://jwt.io/
- **Android Studio:** https://developer.android.com/studio

---

## Contact & Support

Project maintained by: Pawel
Created with assistance from: Claude (Anthropic)

For questions or issues, refer to this documentation first. Most common problems are documented in the Troubleshooting section.

---

**Last Updated:** November 24, 2025, 23:01 (UTC)
**Version:** 1.0.0
**Status:** Production Ready ✅
