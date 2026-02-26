import React from 'react';
import styles from './LoadingSpinner.module.css';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type SpinnerVariant = 'primario' | 'secundario' | 'blanco' | 'gris';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  fullScreen?: boolean;
  overlay?: boolean;
  text?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  variant = 'primario',
  fullScreen = false,
  overlay = false,
  text,
  className = ''
}) => {
  const sizeMap = {
    xs: styles.sizeXs,
    sm: styles.sizeSm,
    md: styles.sizeMd,
    lg: styles.sizeLg,
    xl: styles.sizeXl
  };

  const variantMap = {
    primario: styles.variantPrimario,
    secundario: styles.variantSecundario,
    blanco: styles.variantBlanco,
    gris: styles.variantGris
  };

  const spinnerClasses = [
    styles.spinner,
    sizeMap[size],
    variantMap[variant],
    className
  ].filter(Boolean).join(' ');

  if (fullScreen || overlay) {
    return (
      <div className={`
        ${styles.container} 
        ${overlay ? styles.overlay : ''} 
        ${fullScreen ? styles.fullscreen : ''}
      `}>
        <div className={styles.wrapper}>
          <div className={spinnerClasses} role="status" aria-label="Cargando">
            <div className={styles.circle}></div>
            <div className={styles.circle}></div>
            <div className={styles.circle}></div>
          </div>
          {text && <p className={styles.text}>{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.inline}>
      <div className={spinnerClasses} role="status" aria-label="Cargando">
        <div className={styles.circle}></div>
        <div className={styles.circle}></div>
        <div className={styles.circle}></div>
      </div>
      {text && <span className={`${styles.text} ${styles.textInline}`}>{text}</span>}
    </div>
  );
};