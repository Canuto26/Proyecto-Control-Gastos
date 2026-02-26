import React from 'react';
import styles from './GastoResumen.module.css';

interface GastoResumenProps {
  totalAcumulado: number;
  conteoGastos: number;
  presupuestoLimite?: number;
  mostrarPorcentaje?: boolean;
}

export const GastoResumen: React.FC<GastoResumenProps> = ({
  totalAcumulado,
  conteoGastos,
  presupuestoLimite,
  mostrarPorcentaje = true
}) => {
  const porcentajeUsado = presupuestoLimite 
    ? (totalAcumulado / presupuestoLimite) * 100 
    : null;

  const getPorcentajeColor = (): string => {
    if (!porcentajeUsado) return '';
    if (porcentajeUsado >= 90) return styles.peligro;
    if (porcentajeUsado >= 70) return styles.advertencia;
    return styles.exito;
  };

  const formatMoneda = (valor: number): string => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(valor);
  };

  return (
    <div className={styles.resumen}>
      <div className={styles.principal}>
        <div className={styles.totalAcumulado}>
          <span className={styles.totalLabel}>
            <i className="fas fa-chart-pie"></i>
            Total acumulado
          </span>
          <span className={styles.totalValor}>
            {formatMoneda(totalAcumulado)}
          </span>
        </div>

        <div className={styles.conteoGastos}>
          <span className={styles.conteoLabel}>
            <i className="fas fa-receipt"></i>
            Gastos registrados:
          </span>
          <span className={styles.conteoValor}>{conteoGastos}</span>
        </div>
      </div>

      {presupuestoLimite && mostrarPorcentaje && (
        <div className={styles.presupuesto}>
          <div className={styles.presupuestoInfo}>
            <span className={styles.presupuestoLabel}>
              Presupuesto: {formatMoneda(presupuestoLimite)}
            </span>
            <span className={`${styles.presupuestoPorcentaje} ${getPorcentajeColor()}`}>
              {porcentajeUsado?.toFixed(1)}% usado
            </span>
          </div>
          
          <div className={styles.barraProgreso}>
            <div 
              className={`${styles.barraProgresoLlenado} ${getPorcentajeColor()}`}
              style={{ width: `${Math.min(porcentajeUsado || 0, 100)}%` }}
              role="progressbar"
              aria-valuenow={porcentajeUsado ?? 0}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span className={styles.srOnly}>
                {porcentajeUsado?.toFixed(1)}% del presupuesto utilizado
              </span>
            </div>
          </div>

          {porcentajeUsado && porcentajeUsado > 100 && (
            <div className={styles.alerta}>
              <i className="fas fa-exclamation-triangle"></i>
              Has excedido el presupuesto en {formatMoneda(totalAcumulado - presupuestoLimite)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};