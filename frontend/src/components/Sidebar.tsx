/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  PiggyBank, 
  ShieldCheck, 
  FileText, 
  CheckSquare, 
  Settings, 
  Users, 
  LogOut, 
  Menu, 
  X,
  MapPin,
  Briefcase
} from 'lucide-react';
import { BrandMark } from './BrandMark';

export const Sidebar: React.FC = () => {
  const { activeView, setActiveView, currentUser, logout, propriedade } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Administrador', 'Operador'] },
    { id: 'caixa', label: 'Controle de Caixa', icon: PiggyBank, roles: ['Administrador', 'Operador'] },
    { id: 'despesas', label: 'Controle de Despesas', icon: FileText, roles: ['Administrador', 'Operador'] },
    { id: 'funcionarios', label: 'Controle de Funcionários', icon: Users, roles: ['Administrador', 'Operador'] }, 
    { id: 'epis', label: 'Controle de EPIs', icon: ShieldCheck, roles: ['Administrador', 'Operador'] },
    { id: 'metas', label: 'Controle de Metas', icon: CheckSquare, roles: ['Administrador', 'Operador'] },
    { id: 'relatorios', label: 'Relatórios Fiscais/Práticos', icon: Briefcase, roles: ['Administrador', 'Operador'] },
    { id: 'propriedade', label: 'Minha Propriedade', icon: Settings, roles: ['Administrador', 'Operador'] },
  ];

  const filteredMenuItems = menuItems.filter(item => {
    if (!currentUser) return false;
    return item.roles.includes(currentUser.perfil);
  });

  const handleSelect = (viewId: string) => {
    setActiveView(viewId);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Top Mobile Bar */}
      <div id="mobile-header" className="bg-emerald-900 text-white flex items-center justify-between p-4 lg:hidden border-b border-emerald-800 shadow-sm">
        <div className="flex items-center space-x-2">
          <BrandMark className="h-8 w-8 rounded-lg p-1.5" iconClassName="h-5 w-5" />
          <span className="font-bold text-lg tracking-wide">{propriedade.nome || 'Gestão Rural'}</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-1 rounded-md text-emerald-100 hover:text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          aria-label="Toggle Menu"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Navigation Sidebar Container (Responsive) */}
      <aside 
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white border-r border-neutral-200/80 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:static lg:h-screen`}
      >
        {/* Header Branding */}
        <div className="flex items-center justify-between p-6 bg-emerald-900 border-b border-emerald-950/20 text-white">
          <div className="flex items-center space-x-3">
            <BrandMark className="h-10 w-10 rounded-xl p-2 shadow-inner" iconClassName="h-5 w-5" />
            <div>
              <h1 className="font-bold leading-none tracking-tight text-neutral-100">{propriedade.nome || 'Gestão Rural'}</h1>
              <p className="text-[11px] text-emerald-200 flex items-center mt-1 font-medium">
                <MapPin className="h-3 w-3 mr-1 text-amber-200" />
                {propriedade.cidade ? `${propriedade.cidade} - ${propriedade.estado}` : 'Chapecó - SC'}
              </p>
            </div>
          </div>
          <button 
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Current Active User Info */}
        <div className="p-5 border-b border-neutral-100 bg-neutral-50/50">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-orange-100/80 flex items-center justify-center font-bold text-orange-800 border-2 border-orange-200">
              {currentUser?.nome ? currentUser.nome.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-neutral-800 truncate">{currentUser?.nome}</p>
              <span className={`inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                currentUser?.perfil === 'Administrador' 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                  : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
              }`}>
                {currentUser?.perfil}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isSelected = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition duration-200 ${
                  isSelected 
                    ? 'bg-emerald-850 hover:bg-emerald-900 text-white shadow-md shadow-emerald-900/10' 
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 border border-transparent'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isSelected ? 'text-amber-300' : 'text-neutral-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-neutral-100 bg-neutral-50/35">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border border-neutral-200 text-sm font-medium text-neutral-600 bg-white hover:text-rose-700 hover:bg-rose-50/40 hover:border-rose-200 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <LogOut className="h-4 w-4" />
            <span>Sair do Sistema</span>
          </button>
          <div className="mt-3.5 text-center">
            <p className="text-[10px] text-neutral-400 font-medium">Gestão Rural © 2026</p>
            <p className="text-[9px] text-neutral-300 font-mono">Substituto de Planilhas V1.0</p>
          </div>
        </div>
      </aside>
    </>
  );
};
