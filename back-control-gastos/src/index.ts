import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Importar rutas
import categoriaRoutes from './routes/categoria.routes';
import gastoRoutes from './routes/gasto.routes';

// Importar middleware
import { errorHandler, notFound } from './middleware/error.middleware';

// Configuración
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;
const API_PREFIX = process.env.API_PREFIX || '/api';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Middleware
app.use(helmet());
app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.get('/', (_req, res) => {
  res.json({
    name: 'Blue Building API',
    version: '1.0.0',
    status: 'online',
    timestamp: new Date().toISOString(),
    endpoints: {
      categorias: `${API_PREFIX}/categorias`,
      gastos: `${API_PREFIX}/gastos`,
    },
  });
});

app.use(`${API_PREFIX}/categorias`, categoriaRoutes);
app.use(`${API_PREFIX}/gastos`, gastoRoutes);

// Manejo de errores
app.use(notFound);
app.use(errorHandler);

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
    Servidor iniciado exitosamente!
   Puerto: ${PORT}
   URL: http://localhost:${PORT}
   API: http://localhost:${PORT}${API_PREFIX}
  `);
});