// types/index.ts

/** Respuesta estándar de la API cuando devuelve un cuerpo con data */
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface Categoria {
  id: string;              // UUID de Prisma
  nombre: string;
  _count?: {               // Para el conteo de gastos
    gastos: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface Gasto {
  id: string;              // UUID de Prisma
  descripcion: string;
  monto: number;           // Decimal en Prisma, number en TS
  fechaHora: string;      
  categoriaId: string;
  categoria?: Categoria;    
  createdAt?: string;
  updatedAt?: string;
}

export interface GastoFormData {
  descripcion: string;
  monto: number | string;   
  fechaHora: string;
  categoriaId: string;
}

export interface CategoriaFormData {
  nombre: string;
}

export interface GastoFilters {
  page?: number;
  limit?: number;
  sortBy?: keyof Gasto;
  sortOrder?: 'asc' | 'desc';
  categoriaId?: string;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}