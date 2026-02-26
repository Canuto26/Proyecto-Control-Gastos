import React from 'react';
import styles from './Footer.module.css';

interface FooterProps {
  año?: number;
  mostrarLinks?: boolean;
  version?: string;
}

export const Footer: React.FC<FooterProps> = ({
  año = new Date().getFullYear(),
  mostrarLinks = true,
  version = '1.0.0'
}) => {
  return (
    <footer className={styles.footer} role="contentinfo">
      <div className="contenedor">
        <div className={styles.contenido}>
          <div className={styles.info}>
            <p className={styles.copyright}>
              <i className="fas fa-copyright" aria-hidden="true"></i>
              {año} ControlGastos. Todos los derechos reservados
            </p>
            <p className={styles.hecho}>
              Desarrollado con <i className="fas fa-heart" aria-hidden="true"></i> 
              <span className={styles.srOnly}>amor</span> para la gestión financiera
            </p>
            {version && (
              <p className={styles.version}>
                <i className="fas fa-code-branch" aria-hidden="true"></i>
                v{version}
              </p>
            )}
          </div>

          {mostrarLinks && (
            <div className={styles.links}>
              <a 
                href="#" 
                className={styles.link}
                onClick={(e) => e.preventDefault()}
              >
                <i className="fas fa-file-contract"></i>
                Términos de uso
              </a>
              <span className={styles.separador} aria-hidden="true">|</span>
              <a 
                href="#" 
                className={styles.link}
                onClick={(e) => e.preventDefault()}
              >
                <i className="fas fa-lock"></i>
                Privacidad
              </a>
              <span className={styles.separador} aria-hidden="true">|</span>
              <a 
                href="#" 
                className={styles.link}
                onClick={(e) => e.preventDefault()}
              >
                <i className="fas fa-question-circle"></i>
                Ayuda
              </a>
            </div>
          )}
        </div>

        <div className={styles.estadisticas}>
          <small>
            <i className="fas fa-database"></i>
            {new Date().toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </small>
        </div>
      </div>
    </footer>
  );
};