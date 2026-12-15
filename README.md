# Forex Trading Journal

A full-stack, multi-user Forex Trading Journal that helps traders record their trades, manage trading accounts, document strategies, and analyze their trading performance.

The application is designed to help traders improve their trading discipline through organized records and performance insights.

## Features

### Dashboard
- View an overview of trading performance.
- Track important trading statistics.
- View recent trading activity.
- Monitor account performance.

### Trading Accounts
- Create and manage multiple trading accounts.
- Support Demo, Live, and Prop Firm account types.
- Record account balance, broker, and currency.
- Manage account information.

### Trade Management
- Record and manage Forex trades.
- Store entry and exit information.
- Upload trade screenshots.
- Organize and review trading history.

### Trading Journal
- Keep records of trading activities.
- Document trade decisions and observations.
- Review previous trading sessions.

### Strategies
- Create and manage trading strategies.
- Document entry and exit rules.
- Record risk management rules.
- Track strategy status.

### Analytics
- Analyze trading performance.
- View performance statistics and charts.
- Understand trading results over time.

### Trading Calendar
- View trading activities by date.
- Review historical trades through the calendar.

### User Settings
- Manage profile information.
- Upload a profile picture.
- Switch between dark and light themes.

### Multi-user Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing with bcrypt.
- Private user data protected by authentication.

## Technology Stack

**Frontend**
- React 19
- Vite
- Tailwind CSS 4
- React Router
- Axios
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Cloudinary
- Multer

**Deployment**
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- Image storage: Cloudinary

## Project Structure

```text
forex-trading-journal/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/mintesnotderib/forex-trading-journal.git
cd forex-trading-journal
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

Start the backend development server:

```bash
npm run dev
```

The backend runs locally at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 3. Set up the frontend

Open another terminal:

```bash
cd forex-trading-journal/frontend
npm install
```

The frontend uses the following environment variable to connect to the backend:

```env
VITE_API_URL=http://localhost:5000/api
```

Create a `.env` file inside the frontend folder and add the variable above.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

## API Routes

| Feature | Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Trading Accounts | `/api/accounts` |
| Trades | `/api/trades` |
| Strategies | `/api/strategies` |
| Dashboard | `/api/dashboard` |
| Analytics | `/api/analytics` |
| Calendar | `/api/calendar` |
| Health Check | `/api/health` |

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected API routes require