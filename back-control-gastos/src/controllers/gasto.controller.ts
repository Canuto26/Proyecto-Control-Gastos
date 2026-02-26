// src/controllers/gasto.controller.ts
import { Request, Response, NextFunction } from 'express';
import { 
  prisma, 
  createResponse, 
  createPaginatedResponse,
  getPaginationParams 
} from '../utils/database.utils';
import { AppError } from '../middleware/error.middleware';
import { Prisma } from '@prisma/client';

export class GastoController {
  /**
   * Obtener gastos con paginación y filtros
   * GET /api/gastos
   */
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const sortBy = (req.query.sortBy as string) || 'fechaHora';
      const order = (req.query.order as 'asc' | 'desc') || 'desc';
      const categoriaId = req.query.categoriaId as string;
      const search = req.query.search as string;

      const { skip, take } = getPaginationParams(page, limit);

      // Construir where clause
      const where: Prisma.GastoWhereInput = {};

      if (categoriaId) {
        where.categoriaId = categoriaId;
      }

      if (search) {
        where.descripcion = {
          contains: search,
          mode: 'insensitive',
        };
      }

      // Validar campo de ordenamiento
      const orderBy: Prisma.GastoOrderByWithRelationInput = {};
      if (sortBy === 'categoria') {
        orderBy.categoria = { nombre: order };
      } else {
        // Asegurar que sortBy es una clave válida
        const validSortFields: Array<keyof Prisma.GastoOrderByWithRelationInput> = [
          'fechaHora', 'monto', 'descripcion', 'categoriaId', 'createdAt'
        ];
        
        if (validSortFields.includes(sortBy as any)) {
          (orderBy as any)[sortBy] = order;
        } else {
          // Por defecto ordenar por fechaHora
          orderBy.fechaHora = order;
        }
      }

      // Obtener gastos
      const [gastos, total] = await Promise.all([
        prisma.gasto.findMany({
          where,
          include: {
            categoria: true,
          },
          orderBy,
          skip,
          take,
        }),
        prisma.gasto.count({ where }),
      ]);

      res.json(
        createPaginatedResponse(gastos, total, page, limit)
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener gasto por ID
   * GET /api/gastos/:id
   */
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      
      // Validar que id es un string y no un array
      if (Array.isArray(id)) {
        throw new AppError('ID inválido', 400);
      }

      const gasto = await prisma.gasto.findUnique({
        where: { id },
        include: {
          categoria: true,
        },
      });

      if (!gasto) {
        throw new AppError('Gasto no encontrado', 404);
      }

      res.json(createResponse(gasto, 'Gasto obtenido exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Crear nuevo gasto
   * POST /api/gastos
   */
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { descripcion, monto, fechaHora, categoriaId } = req.body;

      // Validar que categoriaId es un string
      if (!categoriaId || Array.isArray(categoriaId)) {
        throw new AppError('ID de categoría inválido', 400);
      }

      // Verificar que la categoría existe
      const categoria = await prisma.categoria.findUnique({
        where: { id: categoriaId },
      });

      if (!categoria) {
        throw new AppError('Categoría no encontrada', 404);
      }

      // Validar y convertir fecha
      let fechaGasto: Date;
      try {
        fechaGasto = new Date(fechaHora);
        if (isNaN(fechaGasto.getTime())) {
          throw new Error('Fecha inválida');
        }
      } catch {
        throw new AppError('Formato de fecha inválido', 400);
      }

      // Verificar duplicados (opcional - punto extra)
      const existing = await prisma.gasto.findFirst({
        where: {
          descripcion,
          monto,
          fechaHora: {
            gte: new Date(fechaGasto.getTime() - 5 * 60000), // 5 minutos antes
            lte: new Date(fechaGasto.getTime() + 5 * 60000), // 5 minutos después
          },
        },
      });

      if (existing) {
        throw new AppError('Ya existe un gasto similar registrado cerca de esta fecha', 409);
      }

      const gasto = await prisma.gasto.create({
        data: {
          descripcion,
          monto,
          fechaHora: fechaGasto,
          categoriaId,
        },
        include: {
          categoria: true,
        },
      });

      res.status(201).json(createResponse(gasto, 'Gasto creado exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar gasto
   * PUT /api/gastos/:id
   */
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { descripcion, monto, fechaHora, categoriaId } = req.body;

      // Validar que id es un string y no un array
      if (Array.isArray(id)) {
        throw new AppError('ID inválido', 400);
      }

      // Verificar si existe
      const gasto = await prisma.gasto.findUnique({
        where: { id },
      });

      if (!gasto) {
        throw new AppError('Gasto no encontrado', 404);
      }

      // Preparar datos para actualizar
      const data: any = {};
      
      if (descripcion !== undefined) data.descripcion = descripcion;
      if (monto !== undefined) data.monto = monto;
      
      if (fechaHora !== undefined) {
        try {
          const fecha = new Date(fechaHora);
          if (isNaN(fecha.getTime())) {
            throw new Error('Fecha inválida');
          }
          data.fechaHora = fecha;
        } catch {
          throw new AppError('Formato de fecha inválido', 400);
        }
      }

      // Si se actualiza la categoría, verificar que existe
      if (categoriaId !== undefined) {
        if (Array.isArray(categoriaId)) {
          throw new AppError('ID de categoría inválido', 400);
        }

        const categoria = await prisma.categoria.findUnique({
          where: { id: categoriaId },
        });

        if (!categoria) {
          throw new AppError('Categoría no encontrada', 404);
        }
        
        data.categoriaId = categoriaId;
      }

      const updatedGasto = await prisma.gasto.update({
        where: { id },
        data,
        include: {
          categoria: true,
        },
      });

      res.json(createResponse(updatedGasto, 'Gasto actualizado exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar gasto
   * DELETE /api/gastos/:id
   */
  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      // Validar que id es un string y no un array
      if (Array.isArray(id)) {
        throw new AppError('ID inválido', 400);
      }

      // Verificar si existe
      const gasto = await prisma.gasto.findUnique({
        where: { id },
      });

      if (!gasto) {
        throw new AppError('Gasto no encontrado', 404);
      }

      await prisma.gasto.delete({
        where: { id },
      });

      res.json(createResponse(null, 'Gasto eliminado exitosamente'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener resumen de gastos
   * GET /api/gastos/resumen
   */
  async getResumen(_req: Request, res: Response, next: NextFunction) {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfYear = new Date(now.getFullYear(), 0, 1);

      const [
        totalGastos,
        gastosMes,
        gastosAnio,
        categoriasConGastos,
      ] = await Promise.all([
        // Total general
        prisma.gasto.aggregate({
          _sum: { monto: true },
          _count: true,
        }),
        
        // Gastos del mes
        prisma.gasto.aggregate({
          where: {
            fechaHora: {
              gte: startOfMonth,
            },
          },
          _sum: { monto: true },
          _count: true,
        }),
        
        // Gastos del año
        prisma.gasto.aggregate({
          where: {
            fechaHora: {
              gte: startOfYear,
            },
          },
          _sum: { monto: true },
          _count: true,
        }),

        // Gastos por categoría
        prisma.gasto.groupBy({
          by: ['categoriaId'],
          _sum: { monto: true },
          _count: true,
        }),
      ]);

      // Obtener nombres de categorías para enriquecer la respuesta
      const categoriasIds = categoriasConGastos.map(c => c.categoriaId);
      const categorias = await prisma.categoria.findMany({
        where: {
          id: {
            in: categoriasIds,
          },
        },
      });

      const categoriasMap = new Map(categorias.map(c => [c.id, c.nombre]));

      const gastosPorCategoria = categoriasConGastos.map(item => ({
        categoriaId: item.categoriaId,
        categoriaNombre: categoriasMap.get(item.categoriaId) || 'Desconocida',
        total: item._sum.monto || 0,
        cantidad: item._count,
      }));

      res.json(createResponse({
        total: {
          monto: totalGastos._sum.monto || 0,
          cantidad: totalGastos._count,
        },
        mes: {
          monto: gastosMes._sum.monto || 0,
          cantidad: gastosMes._count,
        },
        anio: {
          monto: gastosAnio._sum.monto || 0,
          cantidad: gastosAnio._count,
        },
        porCategoria: gastosPorCategoria,
      }, 'Resumen obtenido'));
    } catch (error) {
      next(error);
    }
  }
}