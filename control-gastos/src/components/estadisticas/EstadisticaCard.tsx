// components/estadisticas/EstadisticaCard.tsx
import React from 'react';
import styles from './EstadisticaCard.module.css';

export type EstadisticaColor = 'primario' | 'secundario' | 'exito' | 'peligro' | 'advertencia' | 'info';

interface EstadisticaCardProps {
  icono: string;
  label: string;
  valor: string;  
  color?: EstadisticaColor;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  delay?: number;
}

export const EstadisticaCard: React.FC<EstadisticaCardProps> = ({
  icono,
  label,
  valor,
  color = 'primario',
  trend,
  delay = 0
}) => {
  const iconoColorClass = {
    primario: styles.iconoPrimario,
    secundario: styles.iconoSecundario,
    exito: styles.iconoExito,
    peligro: styles.iconoPeligro,
    advertencia: styles.iconoAdvertencia,
    info: styles.iconoInfo
  };

  const cardStyle = {
    animationDelay: `${delay}s`
  };

  return (
    <article 
      className={styles.card}
      style={cardStyle}
    >
      <div className={`${styles.icono} ${iconoColorClass[color]}`}>
        <i className={`fas ${icono}`} aria-hidden="true"></i>
      </div>
      
      <div className={styles.info}>
        <span className={styles.label}>{label}</span>
        <span className={styles.valor}>{valor}</span>  {/* ← Simple, sin lógica */}
        
        {trend && (
          <div className={`${styles.trend} ${trend.isPositive ? styles.trendPositive : styles.trendNegative}`}>
            <i className={`fas fa-arrow-${trend.isPositive ? 'up' : 'down'}`}></i>
            <span>{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>
    </article>
  );
};