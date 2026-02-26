import React, { useState, useEffect } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import styles from './Layout.module.css';

interface LayoutProps {
  children: React.ReactNode;
  totalGeneral?: number;
  mostrarFooter?: boolean;
  className?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  totalGeneral = 0,
  mostrarFooter = true,
  className = ''
}) => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const layoutClass = `${styles.layout} ${className}`;

  return (
    <div className={layoutClass}>
      <Header totalGeneral={totalGeneral} />
      
      <main className={styles.main}>
        <div className="contenedor">
          {children}
        </div>
      </main>

      {mostrarFooter && <Footer />}

      {/* Botón de scroll to top */}
      <button
        className={`${styles.scrollTop} ${showScrollTop ? styles.visible : ''}`}
        onClick={handleScrollTop}
        aria-label="Volver arriba"
        title="Volver arriba"
      >
        <i className="fas fa-arrow-up" aria-hidden="true"></i>
      </button>
    </div>
  );
};