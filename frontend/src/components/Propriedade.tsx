/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Save, Sparkles, HelpCircle, MapPin, BadgePercent, TrendingDown } from 'lucide-react';

export const Propriedade: React.FC = () => {
  const { propriedade, updatePropriedade, showToast, zerarFinanceiro } = useApp();

  const [nome, setNome] = useState(propriedade.nome);
  const [responsavel, setResponsavel] = useState(propriedade.responsavel);
  const [tipo, setTipo] = useState(propriedade.tipo);
  const [cidade, setCidade] = useState(propriedade.cidade);
  const [estado, setEstado] = useState(propriedade.estado);
  const [telefone, setTelefone] = useState(propriedade.telefone);
  const [email, setEmail] = useState(propriedade.email);
  const [observacoes, setObservacoes] = useState(propriedade.observacoes);
  const [confirmarZerar, setConfirmarZerar] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome.trim() || !responsavel.trim()) {
      showToast('Por favor, indique no mínimo o Nome da Propriedade e seu Responsável de direito.', 'error');
      return;
    }

    updatePropriedade({
      nome: nome.trim(),
      responsavel: responsavel.trim(),
      tipo: tipo.trim() || 'Avicultura & Agropecuária',
      cidade: cidade.trim(),
      estado: estado.trim(),
      telefone: telefone.trim(),
      email: email.trim(),
      observacoes: observacoes.trim()
    });
  };

  return (
    <div id="propriedade-view" className="space-y-6 font-sans max-w-3xl">
      
      {/* Header View */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-800 tracking-tight flex items-center">
          <Settings className="h-6.5 w-6.5 mr-1.5 text-emerald-850 animate-spin" style={{ animationDuration: '6s' }} />
          Configurações da Propriedade
        </h2>
        <p className="text-xs text-neutral-500 mt-1">Alterações refletidas instantaneamente em relatórios, cabeçalhos, e relatórios legais emitidos.</p>
      </div>

      {/* Main Settings Card */}
      <div className="bg-white border border-neutral-200/85 rounded-2xl p-6 shadow-xs">
        
        {/* Helper Tip */}
        <div className="mb-6 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl text-xs text-emerald-950 flex items-start">
          <Sparkles className="h-4.5 w-4.5 text-emerald-800 mr-2 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Identidade de Emissão:</strong> As informações cadastradas neste módulo substituem as antigas planilhas estáticas. O cabeçalho dos recibos de EPI, ordens financeiras e relatórios anuais usam exatamente estes dados.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Row 1: Nome da Propriedade */}
          <div>
            <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase font-sans">Nome Fantasia da Granja / Fazenda <strong className="text-rose-500">*</strong></label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Granja Sonia Camatti"
              className="block w-full text-xs px-3.5 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-800 focus:border-transparent bg-neutral-50/30 font-semibold"
            />
          </div>

          {/* Row 2: Nome do Responsável Legal */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Produtor Responsável <strong className="text-rose-500">*</strong></label>
              <input
                type="text"
                required
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                placeholder="Ex: Sonia Camatti"
                className="block w-full text-xs px-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Tipo de Atividade Rural</label>
              <input
                type="text"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                placeholder="Ex: Avicultura e Pecuária..."
                className="block w-full text-xs px-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1"
              />
            </div>
          </div>

          {/* Row 3: Coordenadas Geográficas (Cidade / Estado) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Cidade da Sede</label>
              <input
                type="text"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                placeholder="Ex: Chapecó"
                className="block w-full text-xs px-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Estado (UF)</label>
              <input
                type="text"
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                placeholder="Ex: SC"
                className="block w-full text-xs px-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1"
              />
            </div>
          </div>

          {/* Row 4: Contatos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Telefone de Contato</label>
              <input
                type="text"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="Ex: (49) 99887-6655"
                className="block w-full text-xs px-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase font-sans">E-mail Comercial</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: soniacamatti.organico@gmail.com"
                className="block w-full text-xs px-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-800"
              />
            </div>
          </div>

          {/* Row 5: Observações da propriedade */}
          <div>
            <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Anotações Históricas ou Restrições Ambientais</label>
            <textarea
              rows={3}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Dados cadastrais de INCRA, CAR ou diretivas de sustentabilidade da propriedade..."
              className="block w-full text-xs px-3.5 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-800 resize-none bg-neutral-50/10 leading-relaxed"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-neutral-100 flex justify-end">
            <button
              id="btn-save-prop"
              type="submit"
              className="inline-flex items-center justify-center px-5.5 py-3 rounded-xl text-xs font-bold text-white bg-emerald-850 hover:bg-emerald-950 shadow-md shadow-emerald-900/15 transition cursor-pointer"
            >
              <Save className="h-4 w-4 mr-2" />
              Salvar Configurações
            </button>
          </div>

        </form>

      </div>

      {/* Danger Zone */}
      <div className="bg-rose-50/40 border border-rose-200/50 rounded-2xl p-6">
        <h3 className="text-xs font-black uppercase text-rose-800 tracking-wider mb-2">Zona de Perigo / Reinicialização</h3>
        <p className="text-xs text-rose-700/80 mb-4 leading-relaxed">
          As ações abaixo são irreversíveis. Ao zerar os dados financeiros, todo o histórico de fluxo de caixa (entradas e saídas) e as despesas mensais recorrentes cadastradas serão apagados definitivamente do estoque do dispositivo.
        </p>
        
        <div className="flex flex-wrap items-center">
          {!confirmarZerar ? (
            <button
              id="btn-zerar-financeiro"
              type="button"
              onClick={() => setConfirmarZerar(true)}
              className="px-4.5 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow flex items-center gap-1.5 cursor-pointer"
            >
              <TrendingDown className="h-4 w-4" />
              Zerar Dados Financeiros
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                id="btn-zerar-financeiro-confirm"
                type="button"
                onClick={() => {
                  zerarFinanceiro();
                  setConfirmarZerar(false);
                }}
                className="px-4.5 py-2.5 bg-red-750 hover:bg-red-800 active:scale-95 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-1.5 animate-pulse cursor-pointer"
              >
                ⚠️ Confirmar Exclusão do Financeiro!
              </button>
              <button
                id="btn-zerar-financeiro-cancel"
                type="button"
                onClick={() => setConfirmarZerar(false)}
                className="px-4.5 py-2.5 bg-neutral-200 hover:bg-neutral-300 text-neutral-850 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
