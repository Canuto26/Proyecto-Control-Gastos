// src/controllers/categoria.controller.ts
import { Request, Response, NextFunction } from 'express';
import { prisma, createResponse, createPaginatedResponse, getPaginationParams } from '../utils/database.utils';
import { AppError } from '../middleware/error.middleware';

export class CategoriaController {
  /**
   * Obtener todas las categorías
   * GET /api/categorias
   */
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { includeCount } = req.query;
      
      const categorias = await prisma.categoria.findMany({
        orderBy: { nombre: 'asc' },
        include: includeCount === 'true' ? {
          _count: {
            select: { gastos: true }
          }
        } : undefined,
      });

      res.json(createResponse(categorias, 'Categorías obtenidas exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener categorías con paginación
   * GET /api/categorias/paginated
   */
  async getPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const includeCount = req.query.includeCount === 'true';

      const { skip, take } = getPaginationParams(page, limit);

      const [categorias, total] = await Promise.all([
        prisma.categoria.findMany({
          skip,
          take,
          orderBy: { nombre: 'asc' },
          include: includeCount
            ? {
                _count: {
                  select: { gastos: true },
                },
              }
            : undefined,
        }),
        prisma.categoria.count(),
      ]);

      res.json(createPaginatedResponse(categorias, total, page, limit));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener categoría por ID
   * GET /api/categorias/:id
   */
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id: string = req.params.id as string;

      const categoria = await prisma.categoria.findUnique({
        where: { id },
        include: {
          _count: {
            select: { gastos: true }
          }
        },
      });

      if (!categoria) {
        throw new AppError('Categoría no encontrada', 404);
      }

      res.json(createResponse(categoria, 'Categoría obtenida exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Crear nueva categoría
   * POST /api/categorias
   */
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { nombre } = req.body;

      // Verificar si ya existe
      const existing = await prisma.categoria.findUnique({
        where: { nombre },
      });

      if (existing) {
        throw new AppError('Ya existe una categoría con ese nombre', 409);
      }

      const categoria = await prisma.categoria.create({
        data: { nombre },
      });

      res.status(201).json(createResponse(categoria, 'Categoría creada exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar categoría
   * PUT /api/categorias/:id
   */
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id: string = req.params.id as string;
      const { nombre } = req.body;

      // Verificar si existe
      const categoria = await prisma.categoria.findUnique({
        where: { id },
      });

      if (!categoria) {
        throw new AppError('Categoría no encontrada', 404);
      }

      // Si se está actualizando el nombre, verificar que no exista otra con ese nombre
      if (nombre && nombre !== categoria.nombre) {
        const existing = await prisma.categoria.findUnique({
          where: { nombre },
        });

        if (existing) {
          throw new AppError('Ya existe una categoría con ese nombre', 409);
        }
      }

      const updatedCategoria = await prisma.categoria.update({
        where: { id },
        data: { nombre },
      });

      res.json(createResponse(updatedCategoria, 'Categoría actualizada exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar categoría
   * DELETE /api/categorias/:id
   */
  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id: string = req.params.id as string;

      // Verificar si existe
      const categoria = await prisma.categoria.findUnique({
        where: { id },
        include: {
          _count: {
            select: { gastos: true }
          }
        },
      });

      if (!categoria) {
        throw new AppError('Categoría no encontrada', 404);
      }

      // Verificar si tiene gastos asociados
      if ((categoria as any)._count.gastos > 0) {
        throw new AppError('No se puede eliminar una categoría con gastos asociados', 400);
      }

      await prisma.categoria.delete({
        where: { id },
      });

      res.json(createResponse(null, 'Categoría eliminada exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Buscar categorías por nombre
   * GET /api/categorias/search
   */
  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const { q } = req.query;

      if (!q || typeof q !== 'string') {
        throw new AppError('Término de búsqueda requerido', 400);
      }

      const categorias = await prisma.categoria.findMany({
        where: {
          nombre: {
            contains: q,
            mode: 'insensitive',
          },
        },
        orderBy: { nombre: 'asc' },
        include: {
          _count: {
            select: { gastos: true }
          }
        },
      });

      res.json(createResponse(categorias, 'Búsqueda completada'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener estadísticas de categorías
   * GET /api/categorias/estadisticas
   */
  async getEstadisticas(_req: Request, res: Response, next: NextFunction) {
    try {
      const categorias = await prisma.categoria.findMany({
        include: {
          _count: {
            select: { gastos: true }
          },
          gastos: {
            select: { monto: true }
          }
        },
      });

      const total = categorias.length;
      const conGastos = categorias.filter((c: { _count: { gastos: number } }) => c._count.gastos > 0).length;
      const sinGastos = total - conGastos;

      // Categoría más usada (con más gastos)
      let masUsada = null;
      if (categorias.length > 0) {
        const sorted = [...categorias].sort((a, b) => b._count.gastos - a._count.gastos);
        if (sorted[0]._count.gastos > 0) {
          masUsada = {
            nombre: sorted[0].nombre,
            cantidad: sorted[0]._count.gastos,
          };
        }
      }

      res.json(createResponse({
        total,
        conGastos,
        sinGastos,
        masUsada,
      }, 'Estadísticas obtenidas'));
    } catch (error) {
      next(error);
    }
  }
}