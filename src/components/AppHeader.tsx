import React from 'react';

export interface AppHeaderProps {
  readonly onLogout?: () => void;
  readonly onProfile?: () => void;
}

const AppHeader: React.FC<AppHeaderProps> = ({ onLogout, onProfile }) => (
  <header className="bg-surface border-b border-outline-variant fixed top-0 left-0 right-0 z-50 flex justify-between items-center h-16 px-margin-desktop">
    <span className="flex items-center">
      <img className="h-10 w-auto object-contain" src="/empresa.png" alt="UNILINK" />
    </span>
    <div className="flex items-center gap-1">
      <button
        aria-label="Perfil"
        onClick={onProfile}
        className="material-symbols-outlined text-on-surface-variant hover:bg-surface-container-low p-2 rounded-full transition-all"
      >
        account_circle
      </button>
      <button
        aria-label="Cerrar sesión"
        onClick={onLogout}
        className="material-symbols-outlined text-on-surface-variant hover:bg-surface-container-low p-2 rounded-full transition-all"
      >
        logout
      </button>
    </div>
  </header>
);

export default AppHeader;
