// src/middleware/error.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { createErrorResponse } from '../utils/database.utils';

export class AppError extends Error {
  statusCode: number;
  
  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('❌ Error:', err);

  // Error personalizado de la aplicación
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(
      createErrorResponse(err.message, 'Error en la aplicación')
    );
  }

  // Errores de Prisma (usando propiedad `code`)
  if (err && typeof err === 'object' && 'code' in err) {
    switch ((err as { code: string }).code) {
      case 'P2002':
        return res.status(409).json(
          createErrorResponse('Registro duplicado', 'Ya existe un registro con esos datos')
        );
      case 'P2003':
        return res.status(400).json(
          createErrorResponse('Error de referencia', 'La categoría especificada no existe')
        );
      case 'P2025':
        return res.status(404).json(
          createErrorResponse('Registro no encontrado', 'No se encontró el registro solicitado')
        );
      default:
        return res.status(500).json(
          createErrorResponse('Error de base de datos', 'Ocurrió un error en la base de datos')
        );
    }
  }

  // Error de validación
  if (err.name === 'ValidationError') {
    return res.status(400).json(
      createErrorResponse(err.message, 'Error de validación')
    );
  }

  // Error por defecto
  return res.status(500).json(
    createErrorResponse('Error interno del servidor', 'Ocurrió un error inesperado')
  );
};

export const notFound = (req: Request, _res: Response, next: NextFunction) => {
  const error = new AppError(`Ruta no encontrada - ${req.originalUrl}`, 404);
  next(error);
};