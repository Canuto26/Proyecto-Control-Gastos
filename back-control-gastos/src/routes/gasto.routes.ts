// src/routes/gasto.routes.ts
import { Router } from 'express';
import { GastoController } from '../controllers/gasto.controller';
import { gastoValidations } from '../middleware/validation.middleware';

const router = Router();
const controller = new GastoController();

// Rutas públicas
router.get('/', gastoValidations.list, controller.getAll.bind(controller));
router.get('/resumen', controller.getResumen.bind(controller));
router.get('/:id', gastoValidations.getById, controller.getById.bind(controller));

// Rutas de administración
router.post('/', gastoValidations.create, controller.create.bind(controller));
router.put('/:id', gastoValidations.update, controller.update.bind(controller));
router.delete('/:id', gastoValidations.delete, controller.delete.bind(controller));

export default router;