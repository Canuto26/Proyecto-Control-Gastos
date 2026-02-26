import React from 'react';
import styles from './Header.module.css';

interface HeaderProps {
  totalGeneral: number;
}

export const Header: React.FC<HeaderProps> = ({ totalGeneral }) => {
  const formatMonto = (valor: number): string => {
    if (typeof valor !== 'number' || isNaN(valor)) return '0.00';
    return valor.toFixed(2);
  };

  return (
    <header className={styles.header} role="banner">
      <div className="contenedor">
        <div className={styles.contenido}>
          <div className={styles.logo}>
            <i className="fas fa-wallet" aria-hidden="true"></i>
            <h1>Control <span>Gastos</span></h1>
          </div>
          <div className={styles.totalGeneral}>
            <span className={styles.totalLabel}>Total gastado</span>
            <span className={styles.totalMonto}>
              ${formatMonto(totalGeneral)}
            </span>
          </div>
          <button className={styles.btnMenuMovil} aria-label="Menu">
            <i className="fas fa-bars"></i>
          </button>
        </div>
      </div>
    </header>
  );
};