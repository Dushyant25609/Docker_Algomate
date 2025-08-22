import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import session from 'express-session';
import MongoStore from 'connect-mongo';
const connectDB = require('./config');
import routes from './routes/index';
import { setupSwagger } from './swagger';
import './controllers/auth'; // Import OAuth configuration
import './controllers/scrap/scheduler'; // Import scheduler

// Load environment variables
dotenv.config();

const app = express();
app.set('trust proxy', 1);

connectDB();
// Middleware
app.use(express.json()); // Parse JSON request body
app.use(cookieParser()); // Parse cookies
// Configure CORS with specific options
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'https://algomate.kroww.com',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Security headers with adjusted settings for cross-origin
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);

app.use(morgan('dev')); // Logging

// Initialize session middleware before passport
app.use(
  session({
    name: 'lbp_session',
    secret: process.env.SESSION_SECRET!,
    proxy: true,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.DATABASE_URL!,
      ttl: parseInt(process.env.SESSION_EXPIRES!, 10), // Session TTL (1 day)
      autoRemove: 'native',
      crypto: {
        secret: process.env.SESSION_SECRET!,
      },
      dbName: 'lbp',
    }),
    cookie: {
      secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: (process.env.COOKIE_SAMESITE as 'lax' | 'strict' | 'none') || (process.env.NODE_ENV === 'production' ? 'none' : 'lax'),
      maxAge: parseInt(process.env.SESSION_EXPIRES!, 10), // 1 day in milliseconds
      domain: process.env.NODE_ENV === 'development' ? undefined : process.env.COOKIE_DOMAIN,
    },
  })
);

const apiPrefix = process.env.API_PREFIX;

// Swagger Documentation
setupSwagger(app);
// Initialize passport after session middleware
app.use(passport.initialize());
app.use(passport.session());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use(`/${apiPrefix}`, routes);

export default app;
