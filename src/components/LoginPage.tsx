import React from 'react';
import { useLoginForm } from '../hooks/useLoginForm';

export interface LoginPageProps {
  readonly onSuccess?: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const {
    identity, password, showPassword, rememberMe,
    isLoading, isSuccess,
    setIdentity, setPassword, setRememberMe,
    togglePassword, handleSubmit,
  } = useLoginForm(onSuccess);

  return (
    <div className="min-h-screen flex flex-col text-on-surface mesh-gradient overflow-x-hidden relative">
      {/* Decorative glow */}
      <div className="soft-glow" style={{ top: '-100px', right: '-100px' }} />
      <div className="soft-glow" style={{ bottom: '-100px', left: '-100px' }} />

      <main className="flex-grow flex items-center justify-center px-4 relative z-10 min-h-screen">
        <div className="w-full max-w-[420px]">

          {/* Card */}
          <div className="glass-card border border-white/60 px-8 py-10 shadow-2xl rounded-xl relative overflow-hidden">
            {/* Watermark icon */}
            <div className="absolute -right-4 -top-4 opacity-[0.03] select-none pointer-events-none">
              <span className="material-symbols-outlined" style={{ fontSize: '120px' }}>sync_alt</span>
            </div>

            {/* Heading */}
            <div className="mb-6 relative z-10">
              <h1 className="text-2xl font-bold tracking-tight text-primary mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Bienvenido de nuevo
              </h1>
              <p className="text-on-surface-variant text-[11px] uppercase tracking-[0.1em] opacity-80" style={{ fontFamily: 'Geist, monospace', fontWeight: 600 }}>
                Accede a tu panel de control seguro
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              {/* Identity */}
              <div className="space-y-2">
                <label
                  htmlFor="identity"
                  className="block text-on-surface-variant text-[11px] uppercase tracking-widest"
                  style={{ fontFamily: 'Geist, monospace', fontWeight: 600 }}
                >
                  Usuario o Correo electrónico
                </label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">
                    alternate_email
                  </span>
                  <input
                    id="identity"
                    type="text"
                    required
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    placeholder="ej. admin@supportsync.io"
                    className="w-full pl-10 pr-4 py-3 bg-white/50 border border-outline-variant/30 outline-none transition-all focus:border-primary focus:bg-white input-glow text-sm rounded-xl text-on-surface placeholder:text-outline"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label
                    htmlFor="password"
                    className="text-on-surface-variant text-[11px] uppercase tracking-widest"
                    style={{ fontFamily: 'Geist, monospace', fontWeight: 600 }}
                  >
                    Contraseña
                  </label>
                  <a href="#" className="text-[12px] font-medium text-primary hover:text-on-primary-fixed-variant transition-colors">
                    ¿La olvidaste?
                  </a>
                </div>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">
                    lock
                  </span>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-12 py-3 bg-white/50 border border-outline-variant/30 outline-none transition-all focus:border-primary focus:bg-white input-glow text-sm rounded-xl text-on-surface placeholder:text-outline"
                  />
                  <button type="button" onClick={togglePassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors">
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-4 text-on-primary font-semibold shadow-lg transition-all flex items-center justify-center gap-2 group rounded-xl ${
                    isSuccess
                      ? 'bg-green-600'
                      : isLoading
                      ? 'bg-secondary cursor-not-allowed'
                      : 'btn-gradient hover:-translate-y-0.5 active:translate-y-0 active:opacity-90'
                  }`}
                >
                  {isLoading ? (
                    <><span className="material-symbols-outlined animate-spin" style={{ fontSize: '20px' }}>progress_activity</span> Autenticando...</>
                  ) : isSuccess ? (
                    <><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>check_circle</span> Éxito</>
                  ) : (
                    <>
                      <span>Iniciar sesión</span>
                      <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform" style={{ fontSize: '20px' }}>arrow_forward</span>
                    </>
                  )}
                </button>
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-2">
                <input
                  id="remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-outline-variant/50 text-primary cursor-pointer accent-primary"
                />
                <label htmlFor="remember" className="text-on-surface-variant text-sm cursor-pointer hover:text-on-surface transition-colors">
                  Mantener la sesión iniciada por 30 días
                </label>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="mt-12 text-center space-y-6">
            <p className="text-on-surface-variant text-sm">
              ¿Eres nuevo en la plataforma?{' '}
              <a href="#" className="text-primary font-bold hover:underline underline-offset-4">Contactar al administrador</a>
            </p>
            <div className="flex justify-center gap-8 text-outline/70 text-[11px] uppercase" style={{ fontFamily: 'Geist, monospace', letterSpacing: '0.15em', fontWeight: 600 }}>
              {['Privacidad', 'Estado', 'Ayuda'].map((link) => (
                <a key={link} href="#" className="hover:text-primary transition-colors duration-300">{link}</a>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom-left accent bars */}
      <div className="fixed bottom-0 left-0 p-10 hidden lg:block opacity-30 select-none pointer-events-none">
        <div className="flex flex-col gap-3">
          <div className="w-16 h-1.5 bg-primary/40 rounded-full" />
          <div className="w-10 h-1.5 bg-primary/20 rounded-full" />
          <div className="w-20 h-1.5 bg-primary/60 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
