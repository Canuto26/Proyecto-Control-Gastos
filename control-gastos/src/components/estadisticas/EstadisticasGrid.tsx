// components/estadisticas/EstadisticasGrid.tsx
import React from 'react';
import { EstadisticaCard } from './EstadisticaCard';
import styles from './EstadisticasGrid.module.css';

interface EstadisticasGridProps {
  totalGastos: number;      
  totalCategorias: number;   
  gastosMes: number;         
  promedioDia: number;  
}

export const EstadisticasGrid: React.FC<EstadisticasGridProps> = ({
  totalGastos,
  totalCategorias,
  gastosMes,
  promedioDia
}) => {
  const formatNumero = (valor: number): string => {
    if (typeof valor !== 'number' || isNaN(valor)) return '0';
    return new Intl.NumberFormat('es-ES').format(valor);
  };

  const formatMoneda = (valor: number): string => {
    if (typeof valor !== 'number' || isNaN(valor)) return '$0';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(valor);
  };

  const formatMonedaDecimal = (valor: number): string => {
    if (typeof valor !== 'number' || isNaN(valor)) return '$0.00';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(valor);
  };

  return (
    <section className={styles.grid} aria-label="Estadísticas rápidas">
      <EstadisticaCard
        icono="fa-receipt"
        label="Total Gastos"
        valor={formatNumero(totalGastos)}
        color="primario"
      />
      
      <EstadisticaCard
        icono="fa-tags"
        label="Categorías"
        valor={formatNumero(totalCategorias)}
        color="secundario"
      />
      
      <EstadisticaCard
        icono="fa-calendar-alt"
        label="Gastos del mes"
        valor={formatMoneda(gastosMes)}
        color="exito"
      />
      
      <EstadisticaCard
        icono="fa-chart-line"
        label="Promedio/día"
        valor={formatMonedaDecimal(promedioDia)}
        color="info"
      />
    </section>
  );
};