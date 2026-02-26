// components/categorias/CategoriaList.tsx
import React from 'react';
import type { Categoria } from '../../types';
import { CategoriaItem } from './CategoriaItem';
import styles from './CategoriaList.module.css';

interface CategoriaListProps {
  categorias: Categoria[];
  selectedCategoriaId?: string;
  onSelectCategoria?: (categoriaId: string) => void;
}

export const CategoriaList: React.FC<CategoriaListProps> = ({
  categorias,
  selectedCategoriaId,
  onSelectCategoria
}) => {
  if (categorias.length === 0) {
    return (
      <div className={styles.container}>
        <h3 className={styles.subtitulo}>Categorías disponibles</h3>
        <div className="empty-categorias">
          <i className="fas fa-folder-open"></i>
          <p>No hay categorías creadas aún</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.subtitulo}>
        Categorías disponibles ({categorias.length})
      </h3>
      <ul className={styles.lista} role="list">
        {categorias.map((categoria) => (
          <CategoriaItem
            key={categoria.id}
            categoria={categoria}
            isSelected={selectedCategoriaId === categoria.id}
            onSelect={onSelectCategoria}
          />
        ))}
      </ul>
    </div>
  );
};