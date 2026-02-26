// components/gastos/GastoForm.tsx
import React, { useState } from 'react';
import type { GastoFormData, Categoria } from '../../types';
import styles from './GastoForm.module.css';

interface GastoFormProps {
  onSubmit: (data: GastoFormData) => Promise<void>;
  categorias: Categoria[];
  initialData?: GastoFormData;
  isEditing?: boolean;
  isLoading?: boolean;
}

const initialFormState: GastoFormData = {
  descripcion: '',
  monto: '',
  fechaHora: new Date().toISOString().slice(0, 16),
  categoriaId: ''
};

export const GastoForm: React.FC<GastoFormProps> = ({
  onSubmit,
  categorias,
  initialData,
  isEditing = false,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<GastoFormData>(
    initialData || initialFormState
  );
  const [errors, setErrors] = useState<Partial<Record<keyof GastoFormData, string>>>({});

  const validateField = (name: keyof GastoFormData, value: string | number) => {
    switch (name) {
      case 'descripcion':
        if (!value) return 'La descripción es requerida';
        if (String(value).length < 3) return 'Mínimo 3 caracteres';
        if (String(value).length > 100) return 'Máximo 100 caracteres';
        return '';
      case 'monto':
        if (!value) return 'El monto es requerido';
        const montoNum = Number(value);
        if (isNaN(montoNum)) return 'Debe ser un número válido';
        if (montoNum <= 0) return 'El monto debe ser positivo';
        if (montoNum > 999999.99) return 'Monto máximo excedido';
        return '';
      case 'categoriaId':
        if (!value) return 'Debes seleccionar una categoría';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    const error = validateField(name as keyof GastoFormData, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Partial<Record<keyof GastoFormData, string>> = {};
    (Object.keys(formData) as Array<keyof GastoFormData>).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const dataToSubmit = {
      ...formData,
      monto: Number(formData.monto)
    };

    await onSubmit(dataToSubmit);
    
    if (!isEditing) {
      setFormData(initialFormState);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.campoGrupo}>
        <label htmlFor="descripcion" className={styles.campoLabel}>
          <i className="fas fa-align-left"></i>
          Descripción <span className={styles.requerido}>*</span>
        </label>
        <input
          type="text"
          id="descripcion"
          name="descripcion"
          className={styles.campoInput}
          placeholder="Ej: Compra de supermercado"
          maxLength={100}
          value={formData.descripcion}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
        {errors.descripcion && (
          <div className={styles.campoError} role="alert">
            {errors.descripcion}
          </div>
        )}
      </div>

      <div className={styles.campoGrupo}>
        <label htmlFor="monto" className={styles.campoLabel}>
          <i className="fas fa-dollar-sign"></i>
          Monto <span className={styles.requerido}>*</span>
        </label>
        <div className={styles.campoInputGroup}>
          <span className={styles.inputPrefijo}>$</span>
          <input
            type="number"
            id="monto"
            name="monto"
            className={`${styles.campoInput} ${styles.campoConPrefijo}`}
            placeholder="0.00"
            min="0.01"
            step="0.01"
            value={formData.monto}
            onChange={handleChange}
            disabled={isLoading}
            required
          />
        </div>
        {errors.monto && (
          <div className={styles.campoError} role="alert">
            {errors.monto}
          </div>
        )}
      </div>

      <div className={styles.campoGrupo}>
        <label htmlFor="fecha-hora" className={styles.campoLabel}>
          <i className="fas fa-calendar-clock"></i>
          Fecha y Hora
        </label>
        <input
          type="datetime-local"
          id="fecha-hora"
          name="fechaHora"
          className={styles.campoInput}
          value={formData.fechaHora}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
      </div>

      <div className={styles.campoGrupo}>
        <label htmlFor="categoria-gasto" className={styles.campoLabel}>
          <i className="fas fa-tag"></i>
          Categoría <span className={styles.requerido}>*</span>
        </label>
        <select
          name="categoriaId"
          id="categoria-gasto"
          className={styles.campoSelect}
          value={formData.categoriaId}
          onChange={handleChange}
          disabled={isLoading || categorias.length === 0}
          required
        >
          <option value="" disabled>
            {categorias.length === 0 
              ? 'Primero crea una categoría' 
              : '-- Selecciona una categoría --'}
          </option>
          {categorias.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>
        {errors.categoriaId && (
          <div className={styles.campoError} role="alert">
            {errors.categoriaId}
          </div>
        )}
      </div>

      <div className={styles.formAcciones}>
        <button
          type="submit"
          className={styles.btnGuardar}
          disabled={isLoading || categorias.length === 0}
        >
          <i className="fas fa-save"></i>
          {isLoading 
            ? 'Guardando...' 
            : isEditing 
              ? 'Actualizar Gasto' 
              : 'Guardar Gasto'}
        </button>
        {!isEditing && (
          <button
            type="button"
            className={styles.btnLimpiar}
            onClick={() => setFormData(initialFormState)}
            disabled={isLoading}
          >
            <i className="fas fa-undo-alt"></i>
            Limpiar
          </button>
        )}
      </div>
    </form>
  );
};