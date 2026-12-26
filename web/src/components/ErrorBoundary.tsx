import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import apiClient from '../api/client';
import i18n from '../i18n/i18n';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Error inesperado en la interfaz',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Reporte automático y silencioso al Monitor de Errores del SuperAdmin
    const stack = `${error?.stack || ''}\n${info?.componentStack || ''}`.slice(0, 3800);
    apiClient
      .post('/settings/client-error', {
        path: window.location.pathname + window.location.search,
        error_type: error?.name || 'ReactRenderError',
        message: (error?.message || 'Crash de interfaz').slice(0, 900),
        stack_trace: stack,
      })
      .catch(() => {});
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
        <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-7 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold">{i18n.t('Ocurrió un inconveniente visual')}</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              {i18n.t('El incidente ya fue reportado automáticamente al equipo técnico. Tus datos y ventas están seguros.')}
            </p>
            {this.state.message && (
              <p className="text-[11px] font-mono text-rose-300/80 bg-rose-950/40 rounded-xl px-3 py-2 break-words">
                {this.state.message}
              </p>
            )}
          </div>
          <div className="flex gap-2 justify-center pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> {i18n.t('Recargar aplicación')}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
