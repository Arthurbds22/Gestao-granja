/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Caixa } from './components/Caixa';
import { Despesas } from './components/Despesas';
import { Epis } from './components/Epis';
import { Metas } from './components/Metas';
import { Relatorios } from './components/Relatorios';
import { Propriedade } from './components/Propriedade';
import { Funcionarios } from './components/Funcionarios';
import { Login } from './components/Login';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { activeView, currentUser, toasts, removeToast } = useApp();

  // If there's no active logged in session, redirect straight to login gateways
  if (!currentUser) {
    return <Login />;
  }

  // Map state view to functional modules
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'caixa':
        return <Caixa />;
      case 'despesas':
        return <Despesas />;
      case 'epis':
        return <Epis />;
      case 'metas':
        return <Metas />;
      case 'relatorios':
        return <Relatorios />;
      case 'propriedade':
        return <Propriedade />;
      case 'funcionarios':
        return <Funcionarios />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div id="full-app-layout" className="min-h-screen flex flex-col lg:flex-row bg-neutral-50/50 font-sans text-neutral-800">
      
      {/* Drawer menus column */}
      <Sidebar />

      {/* Primary analytical dashboard or list grid */}
      <main id="app-canvas-container" className="flex-1 overflow-y-auto h-screen p-5 md:p-8 lg:p-10">
        <div className="max-w-7xl mx-auto space-y-6">
          {renderActiveView()}
        </div>
      </main>

      {/* Floating interactive notification layers */}
      <div id="toaster-shelf" className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          let typeColor = 'bg-emerald-850 hover:bg-emerald-900 text-white border-emerald-950/20';
          let Icon = CheckCircle;

          if (toast.type === 'error') {
            typeColor = 'bg-rose-900 text-white border-rose-950';
            Icon = AlertCircle;
          } else if (toast.type === 'info') {
            typeColor = 'bg-slate-900 text-white border-slate-950';
            Icon = Info;
          }

          return (
            <div
              key={toast.id}
              className={`p-4 rounded-xl border flex items-start shadow-xl pointer-events-auto animate-in slide-in-from-bottom-5 duration-200 ${typeColor}`}
            >
              <Icon className="h-5 w-5 mr-3 flex-shrink-0 mt-0.5" />
              <div className="flex-1 text-xs font-bold leading-normal">
                {toast.message}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="ml-3.5 p-1 rounded-md text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
