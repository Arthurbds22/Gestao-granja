/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Despesa, DespesaStatus } from '../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Filter, 
  Search, 
  FileText, 
  Check, 
  AlertOctagon, 
  Clock, 
  X,
  FileUp,
  Paperclip,
  Share2,
  Calendar,
  AlertTriangle
} from 'lucide-react';

export const Despesas: React.FC = () => {
  const { 
    despesas, 
    addDespesa, 
    updateDespesa, 
    deleteDespesa, 
    currentUser,
    categorias,
    addCategoria,
    funcionarios,
    showToast 
  } = useApp();

  // Filters State
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todos');

  // Form (Modal) State
  const [modalAberto, setModalAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState(categorias[0] || 'Insumos');
  const [origem, setOrigem] = useState('');
  const [valor, setValor] = useState('');
  const [formaPagamento, setFormaPagamento] = useState('PIX');
  const [observacao, setObservacao] = useState('');

  // New Category inline creation states
  const [showNovaCategoriaForm, setShowNovaCategoriaForm] = useState(false);
  const [novaCategoriaInput, setNovaCategoriaInput] = useState('');

  // Delete Confirm State
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Categories & Forms list
  const formasPagamento = ['PIX', 'Boleto Bancário', 'Dinheiro', 'Transferência (TED)', 'Boleto 30 Dias', 'Débito Automático', 'Cartão de Crédito'];

  // 1. FILTERING LOGIC
  const despesasFiltradas = despesas.filter(d => {
    const matchesTexto = d.descricao.toLowerCase().includes(filtroTexto.toLowerCase()) || 
                         d.origem.toLowerCase().includes(filtroTexto.toLowerCase());
    
    const matchesCategoria = filtroCategoria === 'todos' || d.categoria === filtroCategoria;

    return matchesTexto && matchesCategoria;
  });

  // 2. METRIC STATS
  const totalFaturado = despesasFiltradas.reduce((acc, d) => acc + d.valor, 0);
  
  // Find highest monthly expense
  const maiorDespesa = despesasFiltradas.length > 0
    ? [...despesasFiltradas].sort((a, b) => b.valor - a.valor)[0]
    : null;

  // Compute category totals for highest category
  const categoriaSomas = despesasFiltradas.reduce((acc, d) => {
    acc[d.categoria] = (acc[d.categoria] || 0) + d.valor;
    return acc;
  }, {} as Record<string, number>);

  const maiorCategoria = Object.keys(categoriaSomas).length > 0
    ? Object.entries(categoriaSomas).sort((a, b) => (b[1] as number) - (a[1] as number))[0]
    : null;

  // Formatting Currency Helper
  const formataMoeda = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!descricao.trim() || !valor) {
      showToast('Por favor, preencha os dados obrigatórios.', 'error');
      return;
    }

    const valorNumeric = parseFloat(valor.replace(',', '.'));
    if (isNaN(valorNumeric) || valorNumeric <= 0) {
      showToast('O valor inserido da despesa deve ser um número válido maior que zero.', 'error');
      return;
    }

    const payload = {
      data: '2026-06-14', // Safe background value
      descricao: descricao.trim(),
      categoria,
      origem: origem.trim() || 'Não especificado',
      valor: valorNumeric,
      formaPagamento,
      status: 'Pago' as DespesaStatus, // Safe background value
      observacao: observacao.trim()
    };

    if (editId) {
      updateDespesa(editId, payload, false); // Don't sync cash outflow automatically
    } else {
      addDespesa(payload, false); // Don't sync cash outflow automatically
    }

    fecharModal();
  };

  const abrirModalParaAdicionar = () => {
    setEditId(null);
    setDescricao('');
    setCategoria(categorias[0] || 'Insumos');
    setOrigem('');
    setValor('');
    setFormaPagamento('PIX');
    setObservacao('');
    setShowNovaCategoriaForm(false);
    setNovaCategoriaInput('');
    setModalAberto(true);
  };

  const abrirModalParaEditar = (d: Despesa) => {
    setEditId(d.id);
    setDescricao(d.descricao);
    setCategoria(d.categoria);
    setOrigem(d.origem);
    setValor(d.valor.toString());
    setFormaPagamento(d.formaPagamento);
    setObservacao(d.observacao);
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditId(null);
  };

  const tentarExcluir = (id: string) => {
    if (currentUser?.perfil !== 'Administrador') {
      showToast('Ação restrita! Usuários com perfil de "Operador" não têm permissão para excluir despesas cadastradas.', 'error');
      return;
    }
    setConfirmDeleteId(id);
  };

  const confirmarExclusao = () => {
    if (confirmDeleteId) {
      deleteDespesa(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div id="despesas-view" className="space-y-6 font-sans">
      
      {/* Header View */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-800 tracking-tight flex items-center">
            <FileText className="h-6 w-6 mr-1.5 text-emerald-850" />
            Controle de Despesas
          </h2>
          <p className="text-xs text-neutral-500 mt-1">Gestão focada de obrigações financeiras, passivos contratuais e comprovantes.</p>
        </div>

        <button
          id="btn-adicionar-desp"
          onClick={abrirModalParaAdicionar}
          className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-850 hover:bg-emerald-900 shadow-md shadow-emerald-900/15 transition cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5 mr-1.5" />
          Nova Despesa
        </button>
      </div>

      {/* 1. DESPESAS SUMMARY TIMELINE METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Custo Mensal Estimado */}
        <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Custo Fixo Estimado</span>
            <span className="text-lg font-black text-neutral-800 block">{formataMoeda(totalFaturado)}</span>
          </div>
          <div className="p-2.5 bg-neutral-50 text-neutral-600 rounded-xl font-bold text-xs">
            /mês
          </div>
        </div>

        {/* Total Despesas Cadastradas count */}
        <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Despesas Mensais</span>
            <span className="text-lg font-black text-emerald-700 block">{despesasFiltradas.length} cadastradas</span>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        {/* Highest Gasto Item */}
        <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1 max-w-[70%]">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Maior Gasto Mensal</span>
            <span className="text-xs font-bold text-neutral-500 truncate block">
              {maiorDespesa ? maiorDespesa.descricao : 'Sem dados'}
            </span>
            <span className="text-md font-black text-amber-600 block">
              {maiorDespesa ? formataMoeda(maiorDespesa.valor) : 'R$ 0,00'}
            </span>
          </div>
          <div className="p-2.5 bg-amber-50 text-amber-800 rounded-xl">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        {/* Major Category Group */}
        <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1 max-w-[70%]">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Categoria Principal</span>
            <span className="text-xs font-bold text-neutral-500 truncate block">
              {maiorCategoria ? maiorCategoria[0] : 'Nenhuma'}
            </span>
            <span className="text-md font-black text-rose-700 block">
              {maiorCategoria ? formataMoeda(maiorCategoria[1] as number) : 'R$ 0,00'}
            </span>
          </div>
          <div className="p-2.5 bg-rose-50 text-rose-800 rounded-xl">
            <AlertOctagon className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* 2. ADVANCED FILTER BOARD */}
      <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-xs">
        <div className="flex items-center space-x-2 border-b border-neutral-100 pb-3 mb-4">
          <Filter className="h-4.5 w-4.5 text-neutral-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Filtragem das Despesas Mensais</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Search */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase">Nome / Favorecido</label>
            <div className="relative rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-neutral-400" />
              </div>
              <input
                type="text"
                placeholder="Ex: Aluguel, Prolabore, Energia..."
                value={filtroTexto}
                onChange={(e) => setFiltroTexto(e.target.value)}
                className="block w-full text-xs pl-8.5 pr-2.5 py-2 border border-neutral-200 rounded-lg bg-neutral-50/50 focus:outline-none focus:ring-1 focus:ring-emerald-800"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase">Categoria</label>
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-800"
            >
              <option value="todos">Todas Categorias</option>
              {categorias.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* 3. OUTSTANDING DEBTS GRID LIST */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-xs text-neutral-700">
            <thead className="bg-neutral-50 font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th scope="col" className="px-5 py-3">Descrição Detalhada / Credor</th>
                <th scope="col" className="px-5 py-3">Categoria</th>
                <th scope="col" className="px-5 py-3">Meio Pagto. Preferencial</th>
                <th scope="col" className="px-5 py-3 text-right">Valor Mensal</th>
                <th scope="col" className="px-5 py-3 text-center" style={{ width: '110px' }}>Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150">
              {despesasFiltradas.map((d) => {
                return (
                  <tr key={d.id} className="hover:bg-neutral-50/50 transition">
                    <td className="px-5 py-3.5 font-semibold text-neutral-800 max-w-[250px]">
                      <div>{d.descricao}</div>
                      <div className="text-[10px] text-neutral-400 font-bold mt-0.5 flex items-center">
                        <span className="text-neutral-500 mr-1.5 uppercase">
                          {d.categoria === 'Salário' ? 'Funcionário:' : 'Credor/Origem:'}
                        </span> {d.origem}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-lg bg-neutral-100 text-[10px] font-medium text-neutral-600 border border-neutral-200/30">
                        {d.categoria}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap font-medium text-neutral-500 font-sans">
                      {d.formaPagamento}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap font-mono font-bold text-neutral-900">
                      {formataMoeda(d.valor)} <span className="text-[9px] text-neutral-400">/mês</span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-center">
                      <div className="inline-flex justify-center space-x-1">
                        <button
                          id={`edit-dsp-${d.id}`}
                          onClick={() => abrirModalParaEditar(d)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-emerald-800 hover:bg-emerald-50 transition"
                          title="Detalhar despesa"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          id={`del-dsp-${d.id}`}
                          onClick={() => tentarExcluir(d.id)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-700 hover:bg-rose-50 transition"
                          title="Excluir despesa"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {despesasFiltradas.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-neutral-400 font-medium font-sans text-sm">
                    Nenhuma despesa mensal recorrente cadastrada ou encontrada nesta busca.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. DIALOG MODAL: ADD/EDIT DISPESA WITH RECEIPT */}
      {modalAberto && (
        <div id="modal-expense" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
            
            {/* Header */}
            <div className="flex items-center justify-between p-5 bg-emerald-900 text-white">
              <h3 className="font-bold text-md leading-none">
                {editId ? 'Ficha e Detalhes da Despesa' : 'Novo Lançamento de Despesa'}
              </h3>
              <button 
                onClick={fecharModal} 
                className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto w-full">
              
              {/* Descricao & Valor */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase text-left">Descrição da Despesa <strong className="text-rose-500">*</strong></label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Ração para lote, Energia Elétrica, Aluguel do Barracão..."
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase text-left">Valor Mensal Estimado (R$) <strong className="text-rose-500">*</strong></label>
                  <input
                    type="text"
                    required
                    placeholder="0,00"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-neutral-50/30 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Categoria & Origem */}
              <div className="grid grid-cols-2 gap-4 text-left">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Categoria</label>
                  <select
                    value={categoria}
                    onChange={(e) => {
                      if (e.target.value === '---CRIAR_NOVA---') {
                        setShowNovaCategoriaForm(true);
                      } else {
                        setCategoria(e.target.value);
                        setShowNovaCategoriaForm(false);
                      }
                    }}
                    className="block w-full text-xs px-2 py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-800"
                  >
                    {categorias.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="---CRIAR_NOVA---">+ Criar Nova Categoria...</option>
                  </select>

                  {/* Inline creation form */}
                  {showNovaCategoriaForm && (
                    <div className="mt-1.5 p-2 bg-neutral-50 rounded-lg border border-neutral-200 space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                      <span className="block text-[9px] uppercase font-bold text-neutral-400">Criar Nova Categoria</span>
                      <div className="flex space-x-1.5">
                        <input
                          type="text"
                          placeholder="Nome..."
                          value={novaCategoriaInput}
                          onChange={(e) => setNovaCategoriaInput(e.target.value)}
                          className="flex-grow text-xs px-2 py-1 bg-white border border-neutral-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-850"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const nome = novaCategoriaInput.trim();
                            if (!nome) {
                              showToast('Digite uma descrição válida.', 'error');
                              return;
                            }
                            if (categorias.map(c => c.toLowerCase()).includes(nome.toLowerCase())) {
                              showToast('Esta categoria já existe.', 'info');
                              setCategoria(categorias.find(c => c.toLowerCase() === nome.toLowerCase()) || nome);
                              setShowNovaCategoriaForm(false);
                              setNovaCategoriaInput('');
                              return;
                            }
                            addCategoria(nome);
                            setCategoria(nome);
                            setShowNovaCategoriaForm(false);
                            setNovaCategoriaInput('');
                          }}
                          className="px-2 py-1 bg-emerald-850 hover:bg-emerald-950 text-white rounded text-[10px] font-bold"
                          title="Confirmar criação"
                        >
                          OK
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowNovaCategoriaForm(false);
                            setCategoria(categorias[0] || 'Insumos');
                          }}
                          className="px-1.5 py-1 text-neutral-500 rounded text-[10px] hover:bg-neutral-150 border border-neutral-200"
                        >
                          X
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">
                    {categoria === 'Salário' ? 'Funcionário' : 'Credor / Origem'}
                  </label>
                  <input
                    type="text"
                    list="desp-origem-list"
                    placeholder={categoria === 'Salário' ? 'Selecione ou digite o funcionário...' : 'Nome do fornecedor...'}
                    value={origem}
                    onChange={(e) => setOrigem(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800"
                  />
                  <datalist id="desp-origem-list">
                    {categoria === 'Salário' 
                      ? funcionarios.map(f => <option key={f.id} value={f.nome} />)
                      : null
                    }
                  </datalist>
                </div>
              </div>

              {/* Meio de pagamento */}
              <div className="text-left">
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Meio de Pagamento Preferencial</label>
                <select
                  value={formaPagamento}
                  onChange={(e) => setFormaPagamento(e.target.value)}
                  className="block w-full text-xs px-2 py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none"
                >
                  {formasPagamento.map(form => (
                    <option key={form} value={form}>{form}</option>
                  ))}
                </select>
              </div>

              {/* Observacao - Hidden if category is Salário */}
              {categoria !== 'Salário' && (
                <div className="text-left">
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Anotações Internas</label>
                  <textarea
                    rows={3}
                    placeholder="Registrar observações, periodicidade ou contatos..."
                    value={observacao}
                    onChange={(e) => setObservacao(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-neutral-50/20 resize-none"
                  />
                </div>
              )}

              {/* Action buttons */}
              <div className="flex justify-end space-x-2.5 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={fecharModal}
                  className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-650 hover:bg-neutral-50 transition"
                >
                  Cancelar
                </button>
                <button
                  id="btn-salvar-desp"
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-850 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-900/10 transition"
                >
                  {editId ? 'Atualizar Dados' : 'Gravar Despesa'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmDeleteId && (
        <div id="modal-delete" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xl max-w-sm w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center space-x-2 text-rose-700">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-md font-bold">Confirma Exclusão</h3>
            </div>
            
            <p className="text-xs text-neutral-600 leading-normal text-left">
              Prezado Administrador, você tem certeza de que deseja excluir esta despesa recorrente de sua lista do controle mensal?
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-neutral-100">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-650 hover:bg-neutral-50 transition"
              >
                Cancelar
              </button>
              <button
                id="btn-confirm-delete"
                onClick={confirmarExclusao}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold transition duration-200"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
