import express from 'express';
import fichaRoutes from './routes/fichaRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { verificarAutenticacion } from './middlewares/authMiddleware.js';

const app = express();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/fichas', verificarAutenticacion, fichaRoutes);

export default app;
