// src/routes/categoria.routes.ts
import { Router } from 'express';
import { CategoriaController } from '../controllers/categoria.controller';
import { categoriaValidations } from '../middleware/validation.middleware';

const router = Router();
const controller = new CategoriaController();

// Rutas públicas
router.get('/', controller.getAll.bind(controller));
router.get('/paginated', controller.getPaginated.bind(controller));
router.get('/search', controller.search.bind(controller));
router.get('/estadisticas', controller.getEstadisticas.bind(controller));
router.get('/:id', categoriaValidations.getById, controller.getById.bind(controller));

// Rutas de administración
router.post('/', categoriaValidations.create, controller.create.bind(controller));
router.put('/:id', categoriaValidations.update, controller.update.bind(controller));
router.delete('/:id', categoriaValidations.delete, controller.delete.bind(controller));

export default router;