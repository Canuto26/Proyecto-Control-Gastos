import React from 'react';
import type { Gasto } from '../../types';
import { GastoRow } from './GastoRow';
import styles from './GastoTable.module.css';

interface GastoTableProps {
  gastos: Gasto[];
  total: number;
  onSort: (field: keyof Gasto, order: 'asc' | 'desc') => void;
  sortField: keyof Gasto;
  sortOrder: 'asc' | 'desc';
  onEdit: (gasto: Gasto) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export const GastoTable: React.FC<GastoTableProps> = ({
  gastos,
  total,
  onSort,
  sortField,
  sortOrder,
  onEdit,
  onDelete,
  isLoading
}) => {
  const handleSort = (field: keyof Gasto) => {
    const order = field === sortField && sortOrder === 'asc' ? 'desc' : 'asc';
    onSort(field, order);
  };

  const getSortIcon = (field: keyof Gasto) => {
    if (field !== sortField) return 'fa-sort';
    return sortOrder === 'asc' ? 'fa-sort-up' : 'fa-sort-down';
  };

  const formatTotal = (valor: number): string => {
    if (typeof valor !== 'number' || isNaN(valor)) return '$0.00';
    return `$${valor.toFixed(2)}`;
  };

  return (
    <>
      <div className={styles.resumen}>
        <div className={styles.totalAcumulado}>
          <span className={styles.totalLabel}>Total acumulado</span>
          <span className={styles.totalValor}>
            {formatTotal(total)}
          </span>
        </div>
        <div className={styles.conteoGastos}>
          <span className={styles.conteoLabel}>Gastos registrados:</span>
          <span className={styles.conteoValor}>{gastos.length}</span>
        </div>
      </div>

      <div className={styles.tablaContainer}>
        <table className={styles.tabla}>
          <thead>
            <tr>
              <th scope="col" className="col-descripcion">
                <button
                  className={styles.btnOrden}
                  onClick={() => handleSort('descripcion')}
                >
                  Descripción
                  <i className={`fas ${getSortIcon('descripcion')}`}></i>
                </button>
              </th>
              <th scope="col" className="col-monto">
                <button
                  className={styles.btnOrden}
                  onClick={() => handleSort('monto')}
                >
                  Monto
                  <i className={`fas ${getSortIcon('monto')}`}></i>
                </button>
              </th>
              <th scope="col" className="col-fecha">
                <button
                  className={`${styles.btnOrden} ${sortField === 'fechaHora' ? styles.active : ''}`}
                  onClick={() => handleSort('fechaHora')}
                >
                  Fecha y hora
                  <i className={`fas ${getSortIcon('fechaHora')}`}></i>
                </button>
              </th>
              <th scope="col" className="col-categoria">
                <button
                  className={styles.btnOrden}
                  onClick={() => handleSort('categoriaId')}
                >
                  Categoría
                  <i className={`fas ${getSortIcon('categoriaId')}`}></i>
                </button>
              </th>
              <th scope="col" className="col-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className={styles.loadingCell}>
                  Cargando...
                </td>
              </tr>
            ) : gastos.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyCell}>
                  <div className="sin-gastos">
                    <i className="fas fa-receipt"></i>
                    <p>No hay gastos registrados aún</p>
                    <p className="sugerencia">
                      ¡Comienza agregando tu primer gasto!
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              gastos.map(gasto => (
                <GastoRow
                  key={gasto.id}
                  gasto={gasto}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};