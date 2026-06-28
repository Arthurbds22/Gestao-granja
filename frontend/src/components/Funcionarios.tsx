/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Funcionario } from '../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Phone, 
  DollarSign, 
  X, 
  AlertTriangle,
  Info,
  Search
} from 'lucide-react';

export const Funcionarios: React.FC = () => {
  const { 
    funcionarios, 
    addFuncionario, 
    updateFuncionario, 
    deleteFuncionario, 
    showToast 
  } = useApp();

  // Search filter
  const [filtroTexto, setFiltroTexto] = useState('');

  // Form (Modal) States
  const [modalAberto, setModalAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [salario, setSalario] = useState('');

  // Deletion Confirm State
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filter logic
  const funcionariosFiltrados = funcionarios.filter(f => 
    f.nome.toLowerCase().includes(filtroTexto.toLowerCase()) ||
    f.telefone.includes(filtroTexto)
  );

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome.trim() || !telefone.trim() || !salario) {
      showToast('Por favor, preencha todos os campos obrigatórios (Nome, Número e Salário).', 'error');
      return;
    }

    const salarioNumeric = parseFloat(salario.replace(/[^0-9.]/g, '')) || 0;
    if (salarioNumeric <= 0) {
      showToast('Insira um salário positivo válido.', 'error');
      return;
    }

    const payload = {
      nome: nome.trim(),
      telefone: telefone.trim(),
      salario: salarioNumeric
    };

    if (editId) {
      updateFuncionario(editId, payload);
    } else {
      addFuncionario(payload);
    }

    fecharModal();
  };

  const abrirModalParaAdicionar = () => {
    setEditId(null);
    setNome('');
    setTelefone('');
    setSalario('');
    setModalAberto(true);
  };

  const abrirModalParaEditar = (f: Funcionario) => {
    setEditId(f.id);
    setNome(f.nome);
    setTelefone(f.telefone);
    setSalario(f.salario.toString());
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditId(null);
  };

  // Format currency helper
  const formatarMoeda = (valor: number) => {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div id="funcionarios-view" className="space-y-6 font-sans">
      
      {/* Header View */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-800 tracking-tight flex items-center">
            <Users className="h-6.5 w-6.5 mr-1.5 text-emerald-850" />
            Controle de Funcionários
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Cadastro de colaboradores contratados para atividades da fazenda, com dados de contatos e valores de salários.
          </p>
        </div>

        <button
          id="btn-adicionar-funcionario"
          onClick={abrirModalParaAdicionar}
          className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-850 hover:bg-emerald-900 shadow-md transition cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5 mr-1.5" />
          Novo Colaborador
        </button>
      </div>

      {/* SEARCH AND QUICK STATS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Search bar helper */}
        <div className="lg:col-span-2 bg-white border border-neutral-200/80 p-3.5 rounded-2xl shadow-xxs">
          <label className="block text-[10px] font-black uppercase text-neutral-400 mb-1.5 tracking-wider">Buscar por Nome ou Contato</label>
          <div className="relative">
            <input 
              type="text"
              placeholder="Digite o nome ou telefone..."
              value={filtroTexto}
              onChange={(e) => setFiltroTexto(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-850 text-xs bg-neutral-50/50"
            />
            <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Total employees counter card */}
        <div className="bg-white border border-neutral-200/80 p-3.5 rounded-2xl shadow-xxs flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-black uppercase text-neutral-400 leading-none">Total de Colaboradores</span>
            <span className="block text-xl font-bold text-neutral-850 mt-1">{funcionarios.length}</span>
          </div>
          <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-800">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Sum of Salaries */}
        <div className="bg-white border border-neutral-200/80 p-3.5 rounded-2xl shadow-xxs flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-black uppercase text-neutral-400 leading-none">Folha Salarial Estimada</span>
            <span className="block text-xl font-bold text-orange-700 mt-1">
              {formatarMoeda(funcionarios.reduce((acc, f) => acc + f.salario, 0))}
            </span>
          </div>
          <div className="p-2.5 bg-orange-50 rounded-xl text-orange-700">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* INTEGRATION INFO BANNER */}
      <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 flex items-start gap-3.5 shadow-xxs">
        <Info className="h-5 w-5 text-emerald-800 shrink-0 mt-0.5" />
        <div className="space-y-0.5 text-left">
          <h4 className="text-xs font-bold text-emerald-950">Sincronização Ativa Integrada</h4>
          <p className="text-[11px] text-emerald-800 leading-normal">
            Este painel é interligado diretamente com o <strong>Controle de Despesas</strong>. 
            Cadastrar ou atualizar um colaborador aqui criará e sincronizará automaticamente a despesa correspondente do tipo <strong>Salário</strong> no financeiro, mantendo o controle perfeitamente unificado.
          </p>
        </div>
      </div>

      {/* ACTIVE EMPLOYEES TABLE CARD */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-xs">
            <thead className="bg-neutral-50 font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th scope="col" className="px-5 py-3">Iniciais</th>
                <th scope="col" className="px-5 py-3">Colaborador</th>
                <th scope="col" className="px-5 py-3">Número / Contato</th>
                <th scope="col" className="px-5 py-3">Salário Comercial</th>
                <th scope="col" className="px-5 py-3 text-center" style={{ width: '110px' }}>Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150 text-neutral-700">
              {funcionariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-neutral-400 font-medium font-sans">
                    Nenhum colaborador localizado para os critérios da busca.
                  </td>
                </tr>
              ) : (
                funcionariosFiltrados.map((f) => (
                  <tr key={f.id} className="hover:bg-neutral-50/50 transition">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="h-8 w-8 rounded-lg font-bold flex items-center justify-center text-xs bg-emerald-50 text-emerald-850 border border-emerald-250/50">
                        {f.nome.charAt(0).toUpperCase()}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap font-bold text-neutral-850 font-sans">
                      {f.nome}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-neutral-600">
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3 w-3 text-neutral-400" />
                        {f.telefone}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-bold font-mono text-emerald-850 bg-emerald-50/50 px-2 py-1 rounded text-xs border border-emerald-100/55">
                        {formatarMoeda(f.salario)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-center">
                      <div className="inline-flex justify-center space-x-1">
                        <button
                          id={`edit-func-${f.id}`}
                          onClick={() => abrirModalParaEditar(f)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-emerald-800 hover:bg-emerald-50 transition cursor-pointer"
                          title="Editar Cadastro"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          id={`del-func-${f.id}`}
                          onClick={() => setConfirmDeleteId(f.id)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                          title="Excluir Cadastro"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DIALOG MODAL: ADD/EDIT EMPLOYEE */}
      {modalAberto && (
        <div id="modal-employee" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="flex items-center justify-between p-5 bg-emerald-900 text-white">
              <h3 className="font-bold text-md leading-none">
                {editId ? 'Editar Cadastro de Funcionário' : 'Novo Funcionário'}
              </h3>
              <button 
                onClick={fecharModal} 
                className="p-1 rounded-lg text-emerald-100 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Nome */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Nome Completo do Colaborador <strong className="text-rose-500">*</strong></label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo..."
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-neutral-50/50"
                />
              </div>

              {/* Telefone */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  Número de Telefone / Contato <strong className="text-rose-500">*</strong>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: (49) 99122-3344"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-neutral-50/50 font-mono"
                />
              </div>

              {/* Salario */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase flex items-center gap-1">
                  <DollarSign className="h-3 w-3 text-neutral-450" />
                  Salário Mensal (R$) <strong className="text-rose-500">*</strong>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 3500"
                  value={salario}
                  onChange={(e) => setSalario(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 font-mono"
                />
              </div>

              {/* Action buttons */}
              <div className="flex justify-end space-x-2.5 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={fecharModal}
                  className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-605 hover:bg-neutral-50"
                >
                  Cancelar
                </button>
                <button
                  id="btn-salvar-funcionario"
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-850 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
                >
                  {editId ? 'Salvar Lançamento' : 'Cadastrar'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* EXCLUSION CONFIRM MODAL */}
      {confirmDeleteId && (
        <div id="modal-delete-employee" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xl max-w-sm w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center space-x-2 text-rose-700">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-md font-bold">Confirma Exclusão</h3>
            </div>
            
            <p className="text-xs text-neutral-600 leading-normal font-sans">
              Apagar as informações cadastrais do colaborador? Todo o histórico dele será desvinculado. 
              Gostaria de prosseguir de forma definitiva?
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-neutral-100">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                id="btn-confirm-delete-employee"
                onClick={() => {
                  if (confirmDeleteId) {
                    deleteFuncionario(confirmDeleteId);
                    setConfirmDeleteId(null);
                  }
                }}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
