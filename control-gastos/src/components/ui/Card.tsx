import React from 'react';
import styles from './Card.module.css';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'flat';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
  bordered?: boolean;
  noOverflow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
  header,
  footer,
  onClick,
  hoverable = false,
  bordered = true,
  noOverflow = false,
  ...props
}) => {
  const variantClass = styles[variant];
  const paddingClass = styles[`padding${padding.charAt(0).toUpperCase()}${padding.slice(1)}`];
  const hoverClass = hoverable ? styles.hoverable : '';
  const borderClass = bordered ? styles.bordered : styles.borderless;
  const overflowClass = noOverflow ? styles.noOverflow : '';
  const clickableClass = onClick ? styles.clickable : '';

  const cardClasses = [
    styles.card,
    variantClass,
    paddingClass,
    hoverClass,
    borderClass,
    overflowClass,
    clickableClass,
    className
  ].filter(Boolean).join(' ');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={cardClasses}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? handleKeyDown : undefined}
      {...props}
    >
      {header && <div className={styles.header}>{header}</div>}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
};