import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDatabase, getDatabaseMode } from './config/database';
import { seedDatabaseIfEmpty } from './seeds/seedData';
import authRoutes from './routes/auth.routes';
import servicioRoutes from './routes/servicio.routes';
import citaRoutes from './routes/cita.routes';
import dashboardRoutes from './routes/dashboard.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Configuración segura de CORS para desarrollo y producción (Angular + Next.js)
const allowedOrigins = (
  process.env.CORS_ORIGINS || 'http://localhost:4200,http://localhost:3000,http://localhost:3001'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      // Permitir subdominios de Vercel / Render en producción
      if (origin.endsWith('.vercel.app') || origin.endsWith('.onrender.com')) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Cabeceras básicas de seguridad HTTP
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Health Check para monitoreo en producción (Render / Railway)
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'Medisys Full Stack API (Proyecto Final)',
    version: '4.0.0',
    environment: process.env.NODE_ENV || 'development',
    databaseMode: getDatabaseMode(),
    timestamp: new Date().toISOString(),
  });
});

// Rutas REST principales
app.use('/api/auth', authRoutes);
app.use('/api/servicios', servicioRoutes);
app.use('/api/citas', citaRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Manejo de rutas inexistentes y errores globales
app.use(notFoundHandler);
app.use(errorHandler);

const iniciarServidor = async (): Promise<void> => {
  try {
    await connectDatabase();
    await seedDatabaseIfEmpty();
    app.listen(PORT, () => {
      console.log(`🚀 Backend Medisys v4.0 ejecutándose en http://localhost:${PORT}`);
      console.log(`🔎 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

iniciarServidor();
