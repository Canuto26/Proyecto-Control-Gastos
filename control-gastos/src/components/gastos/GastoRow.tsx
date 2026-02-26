import React, { useState } from 'react';
import type { Gasto } from '../../types';
import styles from './GastoRow.module.css';

interface GastoRowProps {
  gasto: Gasto;
  onEdit: (gasto: Gasto) => void;
  onDelete: (id: string) => void;
  isSelected?: boolean;
}

export const GastoRow: React.FC<GastoRowProps> = ({
  gasto,
  onEdit,
  onDelete,
  isSelected = false
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const formatMonto = (monto: number): string => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(monto);
  };

  const formatFecha = (fechaHora: string): string => {
    const fecha = new Date(fechaHora);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(fecha);
  };

  const getCategoryColorClass = (categoriaNombre: string): string => {
    const colorMap: Record<string, string> = {
      'Alimentación': styles.alimentacion,
      'Transporte': styles.transporte,
      'Entretenimiento': styles.entretenimiento,
      'Servicios': styles.servicios,
      'Salud': styles.salud,
      'Educación': styles.educacion,
      'Ropa': styles.ropa,
      'Hogar': styles.hogar
    };

    return colorMap[categoriaNombre] || styles.default;
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  const rowClass = `${styles.row} ${isSelected ? styles.selected : ''}`;

  return (
    <tr 
      className={rowClass}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <td className="col-descripcion">
        <div className={styles.descripcionContainer}>
          <span className={styles.descripcion}>{gasto.descripcion}</span>
          {isHovered && (
            <span className={styles.idHint}>
              ID: {gasto.id.slice(0, 8)}...
            </span>
          )}
        </div>
      </td>

      <td className="col-monto">
        <span className={`${styles.monto} ${styles.positivo}`}>
          {formatMonto(gasto.monto)}
        </span>
      </td>

      <td className="col-fecha">
        <time dateTime={gasto.fechaHora} className={styles.fecha}>
          <i className="fas fa-calendar-alt" aria-hidden="true"></i>
          {formatFecha(gasto.fechaHora)}
        </time>
      </td>

      <td className="col-categoria">
        {gasto.categoria ? (
          <span className={`${styles.categoriaBadge} ${getCategoryColorClass(gasto.categoria.nombre)}`}>
            <i className="fas fa-tag" aria-hidden="true"></i>
            {gasto.categoria.nombre}
          </span>
        ) : (
          <span className={`${styles.categoriaBadge} ${styles.desconocida}`}>
            <i className="fas fa-question-circle" aria-hidden="true"></i>
            Sin categoría
          </span>
        )}
      </td>

      <td className="col-acciones">
        <div className={styles.acciones}>
          <button
            className={`${styles.btnAccion} ${styles.btnEditar}`}
            onClick={() => onEdit(gasto)}
            onKeyDown={(e) => handleKeyDown(e, () => onEdit(gasto))}
            aria-label={`Editar gasto: ${gasto.descripcion}`}
            title="Editar gasto"
          >
            <i className="fas fa-edit" aria-hidden="true"></i>
          </button>

          <button
            className={`${styles.btnAccion} ${styles.btnEliminar}`}
            onClick={() => onDelete(gasto.id)}
            onKeyDown={(e) => handleKeyDown(e, () => onDelete(gasto.id))}
            aria-label={`Eliminar gasto: ${gasto.descripcion}`}
            title="Eliminar gasto"
          >
            <i className="fas fa-trash-alt" aria-hidden="true"></i>
          </button>
        </div>
      </td>
    </tr>
  );
};