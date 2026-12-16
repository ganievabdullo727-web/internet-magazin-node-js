import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { logger } from './middleware/logger.js';
import { auth, login, logout } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';
import products from './routes/products.js';
import catalog from './routes/catalog.js';
import inventory from './routes/inventory.js';
import dashboard from './routes/dashboard.js';
const app = express();
const port = Number(process.env.PORT || 4000);
// Global middleware: each request goes through these functions in order.
app.use(logger);
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000' }));
app.use(express.json({ limit: '6mb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'ATELIER API' }));
app.post('/api/auth/login', (req, res) => res.json(login(req.body?.email, req.body?.password)));
// Protected middleware: all routes below require an admin token.
app.use('/api', auth);
app.get('/api/auth/me', (req, res) => res.json(req.user));
app.post('/api/auth/logout', (req, res) => { logout(req.token); res.status(204).end(); });
app.use('/api/products', products);
app.use('/api/catalog', catalog);
app.use('/api/inventory', inventory);
app.use('/api/dashboard', dashboard);
app.use(notFound);
app.use(errorHandler);
app.listen(port, '127.0.0.1', () => console.log(`ATELIER API: http://localhost:${port}/api/health`));
