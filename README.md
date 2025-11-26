# FNCP - Personal Spending Tracker

A full-stack web application for tracking daily spendings with support for predefined categories and CSV export functionality.

## Features

- User authentication (register/login)
- Add, edit, and delete daily spendings
- Manage predefined spending categories (headings)
- View spendings by date
- Export spendings to CSV (current month or custom date range)
- Amount tracking in Polish Zloty (PLN)
- Responsive design

## Technology Stack

### Backend
- **Node.js** with **Express.js**
- **TypeScript**
- **PostgreSQL** database
- **JWT** authentication
- **bcrypt** for password hashing

### Frontend
- **Angular 18**
- **TypeScript**
- **SCSS** for styling
- Standalone components
- Reactive Forms

## Project Structure

```
fncp/
├── backend/              # Express.js API
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/   # Auth middleware
│   │   ├── models/       # (Not used - SQL database)
│   │   ├── routes/       # API routes
│   │   └── types/        # TypeScript interfaces
│   ├── database/         # SQL initialization scripts
│   └── package.json
│
├── frontend/             # Angular application
│   ├── src/
│   │   └── app/
│   │       ├── components/   # UI components
│   │       ├── guards/       # Route guards
│   │       ├── models/       # TypeScript interfaces
│   │       └── services/     # API services
│   └── package.json
│
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```bash
createdb fncp
```

Initialize the database schema:

```bash
psql fncp < backend/database/init.sql
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` and configure your settings:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=fncp
DB_USER=your_db_user
DB_PASSWORD=your_db_password

JWT_SECRET=your_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d
```

Start the backend server:

```bash
# Development mode with hot reload
npm run dev

# Or build and run production
npm run build
npm start
```

The API will be available at `http://localhost:3000`

### 3. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm start
# or
ng serve
```

The application will be available at `http://localhost:4200`

## Usage

### First Time Setup

1. Open the application at `http://localhost:4200`
2. Click "Register here" to create a new account
3. Enter your email and password (min 6 characters)
4. After registration, you'll be automatically logged in

### Managing Spendings

1. **Add a Spending:**
   - Select a predefined heading or enter a custom one
   - Enter the amount in PLN
   - Select the date (defaults to today)
   - Click "Add Spending"

2. **Edit a Spending:**
   - Click the edit icon (✏️) next to any spending
   - Modify the details
   - Click "Update"

3. **Delete a Spending:**
   - Click the delete icon (🗑️) next to any spending
   - Confirm the deletion

4. **View by Date:**
   - Use the date selector to view spendings for a specific day
   - The total for the selected date is displayed at the bottom

### Managing Predefined Headings

1. Click "Manage Headings" button
2. Add new headings using the form
3. Delete headings that are no longer needed
4. Click "Back to Spendings" to return

### Exporting Data

1. Click "Export" button
2. Choose either:
   - **Current Month:** Exports all spendings from the current month
   - **Custom Range:** Select start and end dates
3. Click the export button
4. The CSV file will be downloaded automatically

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Spendings
- `POST /api/spendings` - Create spending
- `GET /api/spendings?date=YYYY-MM-DD` - Get spendings by date
- `GET /api/spendings/:id` - Get spending by ID
- `PUT /api/spendings/:id` - Update spending
- `DELETE /api/spendings/:id` - Delete spending
- `GET /api/spendings/export` - Export to CSV

### Predefined Headings
- `GET /api/headings` - Get all headings
- `POST /api/headings` - Create heading
- `DELETE /api/headings/:id` - Delete heading
- `PUT /api/headings/:id/order` - Update heading order

## Initial Predefined Headings

When you register, these predefined headings are automatically created:
- zakupy
- benzyna
- Agnieszka
- czynsz
- księgowa
- prąd
- komórka
- parking

## Mobile App

The mobile app version using Ionic/Capacitor is planned for future development. The current web application is responsive and works well on mobile browsers.

## Development

### Backend Development

```bash
cd backend
npm run dev    # Runs with hot reload
```

### Frontend Development

```bash
cd frontend
npm start      # Runs on http://localhost:4200
```

### Building for Production

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Output will be in dist/ directory
```

## Security Notes

- Passwords are hashed using bcrypt before storage
- JWT tokens are used for authentication
- All spending and heading endpoints require authentication
- CORS is enabled for development (configure for production)

## Future Enhancements

- [ ] Mobile app with Ionic/Capacitor for Android
- [ ] Data visualization (charts/graphs)
- [ ] Budget tracking and alerts
- [ ] Multi-currency support
- [ ] Recurring spendings
- [ ] Categories/tags for better organization
- [ ] Search and filter functionality

## License

ISC

## Author

Created as a personal spending tracker application.
