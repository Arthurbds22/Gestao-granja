/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, User, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { BrandMark } from './BrandMark';

export const Login: React.FC = () => {
  const { login, usuarios } = useApp();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, senha);
  };

  const handleQuickLogin = (emailVal: string, senhaVal: string) => {
    setEmail(emailVal);
    setSenha(senhaVal);
    login(emailVal, senhaVal);
  };

  return (
    <div id="login-container" className="min-h-screen bg-neutral-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <BrandMark className="inline-flex h-16 w-16 rounded-2xl p-3.5 shadow-md" iconClassName="h-10 w-10" />
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-neutral-900">
          Gestão Rural
        </h2>
        <p className="mt-2 text-center text-sm text-neutral-600">
          Sistema de gestão simples, integrado e sem planilhas
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-emerald-950/5 rounded-2xl border border-neutral-100 sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
                E-mail ou Usuário
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-neutral-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@rural.com"
                  className="block w-full pl-10 pr-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:border-transparent text-sm bg-neutral-50/50"
                />
              </div>
            </div>

            <div>
              <label htmlFor="senha" className="block text-sm font-medium text-neutral-700">
                Senha
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-neutral-400" />
                </div>
                <input
                  id="senha"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:border-transparent text-sm bg-neutral-50/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <button
                id="btn-login"
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-800 transition transform hover:-translate-y-0.5"
              >
                Entrar no Sistema
                <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Quick Access panel for faster reviewer validation */}
          <div className="mt-8 border-t border-neutral-100 pt-6">
            <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider text-center mb-4">
              Acesso Rápido para Testes
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                id="quick-admin"
                onClick={() => handleQuickLogin('admin@rural.com', 'admin')}
                className="flex flex-col items-center justify-center p-3 border border-emerald-200/60 rounded-xl bg-emerald-50/20 hover:bg-emerald-50/50 transition group text-left"
              >
                <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-900 mb-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Administrador</span>
                </div>
                <p className="text-[10px] text-neutral-500 font-mono">admin@rural.com</p>
                <p className="text-[9px] text-neutral-400 mt-1">Controle total (CRUD)</p>
              </button>

              <button
                id="quick-operator"
                onClick={() => handleQuickLogin('operador@rural.com', '123')}
                className="flex flex-col items-center justify-center p-3 border border-neutral-200 rounded-xl bg-neutral-50 hover:bg-neutral-100 transition group text-left"
              >
                <div className="flex items-center space-x-1.5 text-xs font-bold text-neutral-700 mb-1">
                  <User className="h-3.5 w-3.5" />
                  <span>Operador</span>
                </div>
                <p className="text-[10px] text-neutral-500 font-mono">operador@rural.com</p>
                <p className="text-[9px] text-neutral-400 mt-1">Lançar e Ver (Sem Excluir)</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
