import React, { useState } from 'react';
import type { CategoriaFormData } from '../../types';
import styles from './CategoriaForm.module.css';

interface CategoriaFormProps {
  onCreateCategoria: (data: CategoriaFormData) => Promise<void>;
  isLoading?: boolean;
}

export const CategoriaForm: React.FC<CategoriaFormProps> = ({
  onCreateCategoria,
  isLoading
}) => {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nombre.trim()) {
      setError('El nombre es requerido');
      return;
    }

    if (nombre.trim().length < 2) {
      setError('El nombre debe tener al menos 2 caracteres');
      return;
    }

    try {
      await onCreateCategoria({ nombre: nombre.trim() });
      setNombre('');
      setError('');
    } catch (err) {
      setError('Error al crear categoría');
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.campoGrupo}>
        <label htmlFor="nombre-categoria" className={styles.campoLabel}>
          <i className="fas fa-pen"></i>
          Nueva Categoría
        </label>
        <div className={styles.campoInputGroup}>
          <input
            type="text"
            id="nombre-categoria"
            className={styles.campoInput}
            placeholder="Ej: Alimentación, Transporte"
            maxLength={30}
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              if (error) setError('');
            }}
            disabled={isLoading}
            required
          />
          <button
            type="submit"
            className={styles.btnAgregar}
            disabled={isLoading}
          >
            <i className="fas fa-plus"></i>
            {isLoading ? 'Agregando...' : 'Agregar'}
          </button>
        </div>
        {error && <div className={styles.campoError}>{error}</div>}
        <small className={styles.campoAyuda}>
          Máximo 30 caracteres
        </small>
      </div>
    </form>
  );
};