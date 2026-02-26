import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import styles from './ConfirmModal.module.css';

export type ConfirmVariant = 'peligro' | 'advertencia' | 'info' | 'exito';

interface ConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  isLoading?: boolean;
  showCancelButton?: boolean;
  icon?: React.ReactNode;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  title = 'Confirmar acción',
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'peligro',
  isLoading = false,
  showCancelButton = true,
  icon
}) => {
  const variantMap = {
    peligro: {
      icon: <i className="fas fa-exclamation-triangle"></i>,
      confirmVariant: 'peligro' as const,
      iconClass: styles.iconPeligro,
      titleIcon: 'fa-exclamation-circle'
    },
    advertencia: {
      icon: <i className="fas fa-exclamation-circle"></i>,
      confirmVariant: 'advertencia' as const,
      iconClass: styles.iconAdvertencia,
      titleIcon: 'fa-exclamation-triangle'
    },
    info: {
      icon: <i className="fas fa-info-circle"></i>,
      confirmVariant: 'info' as const,
      iconClass: styles.iconInfo,
      titleIcon: 'fa-question-circle'
    },
    exito: {
      icon: <i className="fas fa-check-circle"></i>,
      confirmVariant: 'exito' as const,
      iconClass: styles.iconExito,
      titleIcon: 'fa-check-circle'
    }
  };

  const currentVariant = variantMap[variant];

  const footer = (
    <>
      {showCancelButton && (
        <Button
          variant="secundario"
          onClick={onCancel}
          disabled={isLoading}
        >
          {cancelText}
        </Button>
      )}
      <Button
        variant={currentVariant.confirmVariant}
        onClick={onConfirm}
        isLoading={isLoading}
        icon={<i className={`fas ${variantMap[variant].titleIcon}`} />}
      >
        {confirmText}
      </Button>
    </>
  );

  const iconClass = `${styles.icon} ${currentVariant.iconClass}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      footer={footer}
      size="sm"
      closeOnClickOutside={!isLoading}
      closeOnEsc={!isLoading}
    >
      <div className={styles.content}>
        <div className={iconClass}>
          {icon || currentVariant.icon}
        </div>
        <p className={styles.message}>{message}</p>
      </div>
    </Modal>
  );
};