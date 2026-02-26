import React from 'react';
import type { Categoria } from '../../types';
import styles from './CategoriaItem.module.css';

interface CategoriaItemProps {
  categoria: Categoria;
  isSelected?: boolean;
  onSelect?: (categoriaId: string) => void;
  showConteo?: boolean;
}

export const CategoriaItem: React.FC<CategoriaItemProps> = ({
  categoria,
  isSelected = false,
  onSelect,
  showConteo = true
}) => {
  const handleClick = () => {
    if (onSelect) {
      onSelect(categoria.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  // Determinar el color de fondo basado en el nombre de la categoría
  const getCategoryColor = (nombre: string): string => {
    const colors = [
      'rgba(67, 97, 238, 0.1)',   
      'rgba(6, 214, 160, 0.1)',   
      'rgba(239, 71, 111, 0.1)',  
      'rgba(255, 209, 102, 0.1)', 
      'rgba(114, 9, 183, 0.1)',   
      'rgba(17, 138, 178, 0.1)'     
    ];
    
    const index = nombre.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  };

  const itemClass = `${styles.item} ${isSelected ? styles.selected : ''}`;

  return (
    <li 
      className={itemClass}
      role="listitem"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={onSelect ? 0 : -1}
    >
      <div className={styles.info}>
        <div 
          className={styles.colorIndicator}
          style={{ backgroundColor: getCategoryColor(categoria.nombre) }}
        />
        <span className={styles.nombre}>{categoria.nombre}</span>
      </div>
      
      {showConteo && categoria._count && (
        <span className={styles.conteo}>
          {categoria._count.gastos} {categoria._count.gastos === 1 ? 'gasto' : 'gastos'}
        </span>
      )}

      {isSelected && (
        <i className={`fas fa-check ${styles.selectedIcon}`} aria-hidden="true"></i>
      )}
    </li>
  );
};