import { useState, useMemo } from 'react';
import { Layout } from './components/layout/Layout';
import { EstadisticasGrid } from './components/estadisticas/EstadisticasGrid';
import { CategoriaForm } from './components/categorias/CategoriaForm';
import { CategoriaList } from './components/categorias/CategoriaList';
import { GastoForm } from './components/gastos/GastoForm';
import { GastoTable } from './components/gastos/GastoTable';
import { ConfirmModal } from './components/shared/ConfirmModal';
import { LoadingSpinner } from './components/shared/LoadingSpinner';
import { Badge } from './components/ui/Badge';
import { Button } from './components/ui/Button';


import type { 
  Gasto, 
  GastoFormData, 
  Categoria, 
  
} from './types';


import { useCategorias } from './services/categoriaService';
import { useGastos } from './hooks/useGastos';


import '../index.css';

// Typos 
interface Estadisticas {
  totalGastos: number;
  gastosMes: number;
  promedioDia: number;
  gastosPorCategoria: Record<string, number>;
}

// funciones utilitarias
const formatMoneda = (valor: number): string => {
  if (typeof valor !== 'number' || isNaN(valor)) return '$0.00';
  return `$${valor.toFixed(2)}`;
};


function App() {
  // estados
  const [gastoToEdit, setGastoToEdit] = useState<Gasto | null>(null);
  const [gastoToDelete, setGastoToDelete] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [selectedCategoriaId, setSelectedCategoriaId] = useState<string | undefined>(undefined);
  const [showCategoriaModal, setShowCategoriaModal] = useState<boolean>(false);

  // Hooks 
  const {
    categorias,
    isLoading: categoriasLoading,
    error: categoriasError,
    totalCategorias,
    createCategoria,
    refresh: refreshCategorias
  } = useCategorias(true);

  const {
    gastos,
    total: totalGastosCount,
    isLoading: gastosLoading,
    error: gastosError,
    filters,
    setFilters,
    createGasto,
    updateGasto,
    deleteGasto,
    refresh: refreshGastos
  } = useGastos({
    page: 1,
    limit: 10,
    sortBy: 'fechaHora',
    sortOrder: 'desc',
    categoriaId: selectedCategoriaId
  });

  // estadisticas calculadas
  const estadisticas: Estadisticas = useMemo(() => {
    if (gastos.length === 0) {
      return {
        totalGastos: 0,
        gastosMes: 0,
        promedioDia: 0,
        gastosPorCategoria: {}
      };
    }

    const gastosConMontoNumerico = gastos.map(g => ({
      ...g,
      montoNumerico: typeof g.monto === 'string' ? parseFloat(g.monto) : g.monto
    }));
  
    const total = gastosConMontoNumerico.reduce((sum, g) => sum + g.montoNumerico, 0);

    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    inicioMes.setHours(0, 0, 0, 0);
    
    const finMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0);
    finMes.setHours(23, 59, 59, 999);
    
    const hace30Dias = new Date();
    hace30Dias.setDate(hace30Dias.getDate() - 30);
    hace30Dias.setHours(0, 0, 0, 0);
  
    const normalizarFecha = (fechaStr: string): Date => {
      const fecha = new Date(fechaStr);
      return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    };
  
    const gastosDelMes = gastosConMontoNumerico.filter(g => {
      const fechaGasto = normalizarFecha(g.fechaHora);
      return fechaGasto >= inicioMes && fechaGasto <= finMes;
    });
  
    const totalMes = gastosDelMes.reduce((sum, g) => sum + g.montoNumerico, 0);
  
    const gastosUltimos30Dias = gastosConMontoNumerico.filter(g => {
      const fechaGasto = new Date(g.fechaHora);
      return fechaGasto >= hace30Dias;
    });
  
    const totalUltimos30Dias = gastosUltimos30Dias.reduce((sum, g) => sum + g.montoNumerico, 0);
    const promedioDiario = totalUltimos30Dias / 30;
  
    const porCategoria: Record<string, number> = {};
    gastosDelMes.forEach(g => {
      const catId = g.categoriaId;
      porCategoria[catId] = (porCategoria[catId] || 0) + g.montoNumerico;
    });
  
    return {
      totalGastos: total,
      gastosMes: totalMes,
      promedioDia: promedioDiario,
      gastosPorCategoria: porCategoria
    };
  }, [gastos]);
  // formateo
  const getCategoriaNombre = (categoriaId: string): string => {
    const categoria = categorias.find((c: Categoria) => c.id === categoriaId);
    return categoria?.nombre || 'Categoría desconocida';
  };

  // eventos
  const handleCreateGasto = async (data: GastoFormData): Promise<void> => {
    try {
      await createGasto(data);
      refreshCategorias();
    } catch (error) {
      console.error('Error al crear gasto:', error);
    }
  };

  const handleUpdateGasto = async (data: GastoFormData): Promise<void> => {
    if (gastoToEdit) {
      try {
        await updateGasto(gastoToEdit.id, data);
        setGastoToEdit(null);
        refreshCategorias();
      } catch (error) {
        console.error('Error al actualizar gasto:', error);
      }
    }
  };

  const handleDeleteClick = (id: string): void => {
    setGastoToDelete(id);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (gastoToDelete) {
      try {
        await deleteGasto(gastoToDelete);
        setShowDeleteModal(false);
        setGastoToDelete(null);
        refreshCategorias();
      } catch (error) {
        console.error('Error al eliminar gasto:', error);
      }
    }
  };

  const handleEditGasto = (gasto: Gasto): void => {
    setGastoToEdit(gasto);
    document.getElementById('formulario-gasto')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCategoriaSelect = (categoriaId: string): void => {
    const newCategoriaId = categoriaId === selectedCategoriaId ? undefined : categoriaId;
    setSelectedCategoriaId(newCategoriaId);
    setFilters({
      ...filters,
      categoriaId: newCategoriaId,
      page: 1
    });
  };

  const handleSort = (field: SortField, order: SortOrder): void => {
    setFilters({
      ...filters,
      sortBy: field,
      sortOrder: order
    });
  };

  const handlePageChange = (newPage: number): void => {
    setFilters({
      ...filters,
      page: newPage
    });
    document.getElementById('tabla-gastos')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRefresh = (): void => {
    refreshGastos();
    refreshCategorias();
  };

  // render condicional
  if (categoriasError || gastosError) {
    return (
      <Layout totalGeneral={estadisticas.totalGastos}>
        <div className="error-container">
          <i className="fas fa-exclamation-triangle error-icon"></i>
          <h2>Oops! Algo salió mal</h2>
          <p>{categoriasError || gastosError || 'Error desconocido'}</p>
          <Button 
            variant="primario" 
            onClick={handleRefresh}
          >
            <i className="fas fa-sync-alt"></i>
            Reintentar
          </Button>
        </div>
      </Layout>
    );
  }

  // render principal
  return (
    <Layout totalGeneral={estadisticas.totalGastos}>
      {/* Barra de herramientas superior */}
      <div className="toolbar">
        <div className="toolbar-left">
          <Badge variant="info" size="lg" icon={<i className="fas fa-chart-line"></i>}>
            {gastos.length} gastos · {formatMoneda(estadisticas.totalGastos)} total
          </Badge>
          
          {selectedCategoriaId && (
            <Badge 
              variant="primario" 
              removable 
              onRemove={() => handleCategoriaSelect(selectedCategoriaId)}
            >
              Filtro: {getCategoriaNombre(selectedCategoriaId)}
            </Badge>
          )}
        </div>

        <div className="toolbar-right">
          <Button
            variant="texto"
            size="sm"
            onClick={refreshGastos}
            icon={<i className="fas fa-sync-alt"></i>}
          >
            Actualizar
          </Button>

          <Button
            variant="secundario"
            size="sm"
            onClick={() => setShowCategoriaModal(true)}
            icon={<i className="fas fa-cog"></i>}
          >
            Gestionar Categorías
          </Button>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <EstadisticasGrid
        totalGastos={gastos.length}
        totalCategorias={totalCategorias}
        gastosMes={estadisticas.gastosMes}
        promedioDia={estadisticas.promedioDia}
      />

      {/* Grid principal */}
      <div className="dashboard-grid">
        {/* Columna izquierda - Formularios */}
        <div className="columna-formularios">
          {/* Sección de Categorías */}
          <section className="card seccion-categorias" id="seccion-categorias">
            <header className="card-header">
              <h2 className="card-titulo">
                <i className="fas fa-tags"></i>
                Categorías
              </h2>
              <Badge variant="gris">{totalCategorias} total</Badge>
            </header>

            <div className="card-body">
              {categoriasLoading && !categorias.length ? (
                <div className="categorias-loading">
                  <LoadingSpinner size="sm" text="Cargando categorías..." />
                </div>
              ) : (
                <>
                  <CategoriaForm
                    onCreateCategoria={async (data) => {
                      await createCategoria(data);
                      refreshGastos();
                    }}
                    isLoading={categoriasLoading}
                  />

                  {categorias.length > 0 ? (
                    <CategoriaList
                      categorias={categorias}
                      selectedCategoriaId={selectedCategoriaId}
                      onSelectCategoria={handleCategoriaSelect}
                    />
                  ) : (
                    <div className="empty-categorias">
                      <i className="fas fa-folder-open"></i>
                      <p>No hay categorías creadas aún</p>
                      <p className="sugerencia">
                        Crea tu primera categoría para comenzar
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Sección de Registro de Gastos */}
          <section className="card seccion-registro" id="formulario-gasto">
            <header className="card-header">
              <h2 className="card-titulo">
                <i className={`fas fa-${gastoToEdit ? 'edit' : 'plus-circle'}`}></i>
                {gastoToEdit ? 'Editar Gasto' : 'Registrar Nuevo Gasto'}
              </h2>
              {gastoToEdit && (
                <Button
                  variant="texto"
                  size="sm"
                  onClick={() => setGastoToEdit(null)}
                  icon={<i className="fas fa-times"></i>}
                >
                  Cancelar edición
                </Button>
              )}
            </header>

            <div className="card-body">
              {categorias.length === 0 ? (
                <div className="no-categorias-warning">
                  <i className="fas fa-exclamation-circle"></i>
                  <p>Necesitas crear al menos una categoría para registrar gastos</p>
                  <Button
                    variant="primario"
                    size="sm"
                    onClick={() => document.getElementById('seccion-categorias')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    <i className="fas fa-arrow-up"></i>
                    Ir a Categorías
                  </Button>
                </div>
              ) : (
                <GastoForm
                  key={gastoToEdit?.id || 'new'}
                  onSubmit={gastoToEdit ? handleUpdateGasto : handleCreateGasto}
                  categorias={categorias}
                  initialData={gastoToEdit ? {
                    descripcion: gastoToEdit.descripcion,
                    monto: gastoToEdit.monto,
                    fechaHora: gastoToEdit.fechaHora.slice(0, 16),
                    categoriaId: gastoToEdit.categoriaId
                  } : undefined}
                  isEditing={!!gastoToEdit}
                  isLoading={gastosLoading}
                />
              )}
            </div>
          </section>
        </div>

        {/* Columna derecha - Listado de Gastos */}
        <div className="columna-listado">
          <section className="card seccion-gastos" id="tabla-gastos">
            <header className="card-header">
              <h2 className="card-titulo">
                <i className="fas fa-history"></i>
                Historial de Gastos
              </h2>

              <div className="controles-tabla">
                {/* Ordenamiento */}
                <div className="ordenamiento-buttons">
                  <Button
                    variant={filters.sortBy === 'fechaHora' ? 'primario' : 'texto'}
                    size="sm"
                    onClick={() => handleSort('fechaHora', filters.sortOrder === 'desc' ? 'asc' : 'desc')}
                    icon={<i className={`fas fa-sort-amount-${filters.sortOrder === 'desc' ? 'down' : 'up'}`}></i>}
                  >
                    Fecha
                  </Button>
                  <Button
                    variant={filters.sortBy === 'monto' ? 'primario' : 'texto'}
                    size="sm"
                    onClick={() => handleSort('monto', filters.sortOrder === 'desc' ? 'asc' : 'desc')}
                    icon={<i className="fas fa-dollar-sign"></i>}
                  >
                    Monto
                  </Button>
                  <Button
                    variant={filters.sortBy === 'descripcion' ? 'primario' : 'texto'}
                    size="sm"
                    onClick={() => handleSort('descripcion', filters.sortOrder === 'desc' ? 'asc' : 'desc')}
                    icon={<i className={`fas fa-sort-alpha-${filters.sortOrder === 'desc' ? 'down' : 'up'}`}></i>}
                  >
                    Descripción
                  </Button>
                </div>

                {/* Paginación */}
                <div className="paginacion-info">
                  <Badge variant="gris">
                    Página {filters.page} · {filters.limit} por página
                  </Badge>
                </div>
              </div>
            </header>

            <div className="card-body">
              {gastosLoading && !gastos.length ? (
                <div className="gastos-loading">
                  <LoadingSpinner size="lg" text="Cargando gastos..." />
                </div>
              ) : (
                <GastoTable
                  gastos={gastos}
                  total={estadisticas.totalGastos}
                  onSort={handleSort}
                  sortField={filters.sortBy}
                  sortOrder={filters.sortOrder}
                  onEdit={handleEditGasto}
                  onDelete={handleDeleteClick}
                  isLoading={gastosLoading}
                />
              )}

              {/* Controles de paginación */}
              {!gastosLoading && totalGastosCount > 0 && (
                <div className="paginacion-controls">
                  <Button
                    variant="secundario"
                    size="sm"
                    disabled={filters.page === 1}
                    onClick={() => handlePageChange((filters.page || 1) - 1)}
                    icon={<i className="fas fa-chevron-left"></i>}
                  >
                    Anterior
                  </Button>
                  <span className="paginacion-pages">
                    {filters.page} / {Math.ceil(totalGastosCount / (filters.limit || 10))}
                  </span>
                  <Button
                    variant="secundario"
                    size="sm"
                    disabled={(filters.page || 1) >= Math.ceil(totalGastosCount / (filters.limit || 10))}
                    onClick={() => handlePageChange((filters.page || 1) + 1)}
                    icon={<i className="fas fa-chevron-right"></i>}
                    iconPosition="right"
                  >
                    Siguiente
                  </Button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Modal de confirmación para eliminar */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Eliminar Gasto"
        message="¿Estás seguro de que deseas eliminar este gasto? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="peligro"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setShowDeleteModal(false);
          setGastoToDelete(null);
        }}
        isLoading={gastosLoading}
      />

      {/* Modal de gestión de categorías */}
      <ConfirmModal
        isOpen={showCategoriaModal}
        title="Gestión de Categorías"
        message="¿Deseas ir a la sección de categorías?"
        confirmText="Ir a Categorías"
        cancelText="Cancelar"
        variant="info"
        onConfirm={() => {
          setShowCategoriaModal(false);
          document.getElementById('seccion-categorias')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onCancel={() => setShowCategoriaModal(false)}
      />
    </Layout>
  );
}

export default App;