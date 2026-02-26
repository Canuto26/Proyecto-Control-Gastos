// src/middleware/validation.middleware.ts
import { Request, Response, NextFunction } from 'express';


const expressValidator = require('express-validator') as any;
const { body, param, query, validationResult } = expressValidator;

export const validateRequest = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      errors: errors.array(),
      message: 'Error de validación',
    });
    return;
  }
  next();
};

// Validaciones para Categorías
export const categoriaValidations = {
  create: [
    body('nombre')
      .notEmpty().withMessage('El nombre es requerido')
      .isString().withMessage('El nombre debe ser texto')
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim()
      .escape(),
    validateRequest,
  ],
  
  update: [
    param('id')
      .isUUID().withMessage('ID de categoría inválido'),
    body('nombre')
      .optional()
      .isString().withMessage('El nombre debe ser texto')
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim()
      .escape(),
    validateRequest,
  ],
  
  getById: [
    param('id')
      .isUUID().withMessage('ID de categoría inválido'),
    validateRequest,
  ],
  
  delete: [
    param('id')
      .isUUID().withMessage('ID de categoría inválido'),
    validateRequest,
  ],
};

// Validaciones para Gastos
export const gastoValidations = {
  create: [
    body('descripcion')
      .notEmpty().withMessage('La descripción es requerida')
      .isString().withMessage('La descripción debe ser texto')
      .isLength({ min: 3, max: 255 }).withMessage('La descripción debe tener entre 3 y 255 caracteres')
      .trim()
      .escape(),
    
    body('monto')
      .notEmpty().withMessage('El monto es requerido')
      .isFloat({ min: 0.01 }).withMessage('El monto debe ser un número positivo mayor a 0')
      .toFloat(),
    
    body('fechaHora')
      .notEmpty().withMessage('La fecha y hora es requerida')
      .isISO8601().withMessage('Formato de fecha inválido')
      .toDate(),
    
    body('categoriaId')
      .notEmpty().withMessage('La categoría es requerida')
      .isUUID().withMessage('ID de categoría inválido'),
    
    validateRequest,
  ],
  
  update: [
    param('id')
      .isUUID().withMessage('ID de gasto inválido'),
    
    body('descripcion')
      .optional()
      .isString().withMessage('La descripción debe ser texto')
      .isLength({ min: 3, max: 255 }).withMessage('La descripción debe tener entre 3 y 255 caracteres')
      .trim()
      .escape(),
    
    body('monto')
      .optional()
      .isFloat({ min: 0.01 }).withMessage('El monto debe ser un número positivo mayor a 0')
      .toFloat(),
    
    body('fechaHora')
      .optional()
      .isISO8601().withMessage('Formato de fecha inválido')
      .toDate(),
    
    body('categoriaId')
      .optional()
      .isUUID().withMessage('ID de categoría inválido'),
    
    validateRequest,
  ],
  
  getById: [
    param('id')
      .isUUID().withMessage('ID de gasto inválido'),
    validateRequest,
  ],
  
  delete: [
    param('id')
      .isUUID().withMessage('ID de gasto inválido'),
    validateRequest,
  ],
  
  list: [
    query('page')
      .optional()
      .isInt({ min: 1 }).withMessage('La página debe ser un número entero positivo')
      .toInt(),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 }).withMessage('El límite debe ser entre 1 y 100')
      .toInt(),
    
    query('sortBy')
      .optional()
      .isIn(['fechaHora', 'monto', 'descripcion', 'categoriaId'])
      .withMessage('Campo de ordenamiento inválido'),
    
    query('order')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Orden debe ser asc o desc'),
    
    query('categoriaId')
      .optional()
      .isUUID().withMessage('ID de categoría inválido'),
    
    query('search')
      .optional()
      .isString().withMessage('Búsqueda debe ser texto')
      .trim(),
    
    validateRequest,
  ],
};