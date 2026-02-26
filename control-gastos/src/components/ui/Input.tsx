// components/ui/Input.tsx
import { forwardRef, useState } from 'react';
import styles from './Input.module.css';

export type InputVariant = 'default' | 'error' | 'success' | 'warning';
export type InputSize = 'sm' | 'md' | 'lg';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  variant?: InputVariant;
  inputSize?: InputSize;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  onIconClick?: () => void;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  hint,
  variant = 'default',
  inputSize = 'md',
  fullWidth = false,
  icon,
  iconPosition = 'left',
  onIconClick,
  className = '',
  containerClassName = '',
  id,
  disabled,
  required,
  type = 'text',
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  const variantClass = error ? styles.error : styles[variant];
  const sizeClass = styles[inputSize];
  const widthClass = fullWidth ? styles.fullWidth : '';
  const iconClass = icon ? styles.hasIcon : '';

  const inputClasses = [
    styles.input,
    variantClass,
    sizeClass,
    widthClass,
    iconClass,
    className
  ].filter(Boolean).join(' ');

  const handleIconClick = () => {
    if (isPassword) {
      setShowPassword(!showPassword);
    } else if (onIconClick) {
      onIconClick();
    }
  };

  const renderIcon = () => {
    if (isPassword) {
      return (
        <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`} />
      );
    }
    return icon;
  };

  return (
    <div className={`${styles.container} ${fullWidth ? styles.containerFullWidth : ''} ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}

      <div className={styles.wrapper}>
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          className={inputClasses}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          {...props}
        />

        {icon && (
          <button
            type="button"
            className={`${styles.icon} ${iconPosition === 'left' ? styles.iconLeft : styles.iconRight} ${isPassword ? styles.iconClickable : ''}`}
            onClick={handleIconClick}
            tabIndex={isPassword ? 0 : -1}
            aria-label={isPassword ? (showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña') : undefined}
          >
            {renderIcon()}
          </button>
        )}
      </div>

      {error && (
        <div id={`${inputId}-error`} className={`${styles.feedback} ${styles.feedbackError}`} role="alert">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i>
          {error}
        </div>
      )}

      {hint && !error && (
        <div id={`${inputId}-hint`} className={`${styles.feedback} ${styles.feedbackHint}`}>
          <i className="fas fa-info-circle" aria-hidden="true"></i>
          {hint}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';