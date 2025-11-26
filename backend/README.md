# FNCP Backend API

Backend API for FNCP (spending tracker) application built with Express.js, TypeScript, and PostgreSQL.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create PostgreSQL database:
```bash
createdb fncp
```

3. Initialize database schema:
```bash
psql fncp < database/init.sql
```

4. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

5. Update `.env` with your database credentials and JWT secret.

## Development

Run in development mode with hot reload:
```bash
npm run dev
```

## Build

Compile TypeScript to JavaScript:
```bash
npm run build
```

## Production

Start the production server:
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Spendings
- `POST /api/spendings` - Create spending (requires auth)
- `GET /api/spendings` - Get all spendings (requires auth)
- `GET /api/spendings?date=YYYY-MM-DD` - Get spendings by date (requires auth)
- `GET /api/spendings/:id` - Get spending by ID (requires auth)
- `PUT /api/spendings/:id` - Update spending (requires auth)
- `DELETE /api/spendings/:id` - Delete spending (requires auth)
- `GET /api/spendings/export?startDate=...&endDate=...` - Export to CSV (requires auth)
- `GET /api/spendings/export?currentMonth=true` - Export current month to CSV (requires auth)

### Predefined Headings
- `GET /api/headings` - Get all predefined headings (requires auth)
- `POST /api/headings` - Create predefined heading (requires auth)
- `DELETE /api/headings/:id` - Delete predefined heading (requires auth)
- `PUT /api/headings/:id/order` - Update heading display order (requires auth)

## Authentication

Protected endpoints require Bearer token in Authorization header:
```
Authorization: Bearer <token>
```
