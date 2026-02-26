import React from 'react';
import styles from './Badge.module.css';

export type BadgeVariant = 
  | 'primario' 
  | 'secundario' 
  | 'exito' 
  | 'peligro' 
  | 'advertencia' 
  | 'info' 
  | 'gris'
  | 'alimentacion'
  | 'transporte'
  | 'entretenimiento'
  | 'servicios';

export type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
  pill?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primario',
  size = 'md',
  icon,
  removable = false,
  onRemove,
  className = '',
  pill = true
}) => {
  const sizeClass = styles[size];
  const variantClass = styles[variant];
  const pillClass = pill ? styles.pill : styles.square;

  const badgeClasses = [
    styles.badge,
    sizeClass,
    variantClass,
    pillClass,
    className
  ].filter(Boolean).join(' ');

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove?.();
  };

  return (
    <span className={badgeClasses}>
      {icon && <span className={styles.icon}>{icon}</span>}
      <span className={styles.text}>{children}</span>
      {removable && (
        <button
          className={styles.remove}
          onClick={handleRemove}
          aria-label="Eliminar"
          type="button"
        >
          <i className="fas fa-times" aria-hidden="true"></i>
        </button>
      )}
    </span>
  );
};