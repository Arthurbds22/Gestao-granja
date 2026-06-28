/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Movimentacao, MovimentacaoTipo } from '../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Filter, 
  Search, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  X,
  AlertTriangle,
  Info
} from 'lucide-react';

export const Caixa: React.FC = () => {
  const { 
    movimentacoes, 
    addMovimentacao, 
    updateMovimentacao, 
    deleteMovimentacao, 
    currentUser,
    categorias,
    addCategoria,
    deleteCategoria,
    showToast 
  } = useApp();

  // Filters State
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todos');
  const [filtroMes, setFiltroMes] = useState<string>('todos'); // formatted as "MM"
  const [filtroAno, setFiltroAno] = useState<string>('2026');

  // Form (Modal) State
  const [modalAberto, setModalAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  
  const [tipo, setTipo] = useState<MovimentacaoTipo>('entrada');
  const [data, setData] = useState('2026-06-14');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState(categorias[0] || 'Insumos');
  const [origem, setOrigem] = useState('');
  const [valor, setValor] = useState('');
  const [observacao, setObservacao] = useState('');

  // Deletion Confirmation State
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // New Category inline creation states
  const [showNovaCategoriaForm, setShowNovaCategoriaForm] = useState(false);
  const [novaCategoriaInput, setNovaCategoriaInput] = useState('');

  // Category management panel state
  const [categoriasPainelAberto, setCategoriasPainelAberto] = useState(false);
  const [novoCategoriaNome, setNovoCategoriaNome] = useState('');

  // 1. FILTERING LOGIC
  const movimentacoesFiltradas = movimentacoes.filter(m => {
    const dataObj = new Date(m.data + 'T00:00:00');
    const anoMov = m.data.split('-')[0];
    const mesMov = m.data.split('-')[1]; // "06" e.g.

    const matchesTexto = m.descricao.toLowerCase().includes(filtroTexto.toLowerCase()) || 
                         m.origem.toLowerCase().includes(filtroTexto.toLowerCase()) ||
                         m.observacao.toLowerCase().includes(filtroTexto.toLowerCase());

    const matchesTipo = filtroTipo === 'todos' || m.tipo === filtroTipo;
    const matchesCategoria = filtroCategoria === 'todos' || m.categoria === filtroCategoria;
    const matchesMes = filtroMes === 'todos' || mesMov === filtroMes;
    const matchesAno = filtroAno === 'todos' || anoMov === filtroAno;

    return matchesTexto && matchesTipo && matchesCategoria && matchesMes && matchesAno;
  });

  // 2. TOTAL METRICS IN PERIOD
  const totalEntradas = movimentacoesFiltradas
    .filter(m => m.tipo === 'entrada')
    .reduce((acc, m) => acc + m.valor, 0);

  const totalSaidas = movimentacoesFiltradas
    .filter(m => m.tipo === 'saida')
    .reduce((acc, m) => acc + m.valor, 0);

  const saldoFiltrado = totalEntradas - totalSaidas;

  // Formatting Currency Helper
  const formataMoeda = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Submit Handler (Create/Edit)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!data || !descricao.trim() || !tipo || !valor) {
      showToast('Por favor, preencha todos os campos obrigatórios (Data, Descrição, Tipo, Valor).', 'error');
      return;
    }

    const valorNumeric = parseFloat(valor.replace(',', '.'));
    if (isNaN(valorNumeric) || valorNumeric <= 0) {
      showToast('O valor inserido do caixa deve ser um número válido maior que zero.', 'error');
      return;
    }

    const payload = {
      tipo,
      data,
      descricao: descricao.trim(),
      categoria,
      origem: origem.trim() || 'Não especificado',
      valor: valorNumeric,
      observacao: observacao.trim()
    };

    if (editId) {
      updateMovimentacao(editId, payload);
    } else {
      addMovimentacao(payload);
    }

    fecharModal();
  };

  const abrirModalParaAdicionar = () => {
    setEditId(null);
    setTipo('entrada');
    setData('2026-06-14');
    setDescricao('');
    setCategoria(categorias[0] || 'Insumos');
    setOrigem('');
    setValor('');
    setObservacao('');
    setShowNovaCategoriaForm(false);
    setNovaCategoriaInput('');
    setModalAberto(true);
  };

  const abrirModalParaEditar = (m: Movimentacao) => {
    if (m.despesaLinkId) {
      showToast('Esta movimentação de saída está vinculada e sincronizada a uma despesa. Recomendamos alterá-la na tela de Controle de Despesas para manter coerência.', 'info');
    }
    setEditId(m.id);
    setTipo(m.tipo);
    setData(m.data);
    setDescricao(m.descricao);
    setCategoria(m.categoria);
    setOrigem(m.origem);
    setValor(m.valor.toString());
    setObservacao(m.observacao);
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditId(null);
  };

  const tentarExcluir = (id: string, despesaLinked?: string) => {
    // Access control: only Admin can delete
    if (currentUser?.perfil !== 'Administrador') {
      showToast('Ação restrita! Usuários com perfil de "Operador" não têm permissão para excluir movimentações financeiras.', 'error');
      return;
    }

    if (despesaLinked) {
      setConfirmDeleteId(id);
      showToast('Esta saída está vinculada a um registro de despesa. Se excluir aqui, as tabelas ficarão dessincronizadas. Recomendamos excluir pela aba "Despesas".', 'info');
    } else {
      setConfirmDeleteId(id);
    }
  };

  const confirmarExclusao = () => {
    if (confirmDeleteId) {
      // Find item
      const found = movimentacoes.find(m => m.id === confirmDeleteId);
      if (found) {
        deleteMovimentacao(confirmDeleteId);
      }
      setConfirmDeleteId(null);
    }
  };

  return (
    <div id="caixa-view" className="space-y-6 font-sans">
      
      {/* Header View */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-800 tracking-tight flex items-center">
            <DollarSign className="h-6 w-6 mr-1.5 text-emerald-850" />
            Controle de Caixa
          </h2>
          <p className="text-xs text-neutral-500 mt-1">Lançamento geral de fluxos de entradas e saídas da propriedade.</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="btn-gerenciar-categorias"
            onClick={() => setCategoriasPainelAberto(!categoriasPainelAberto)}
            className={`inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold border transition focus:outline-none cursor-pointer ${
              categoriasPainelAberto 
                ? 'bg-neutral-800 text-white border-neutral-800 shadow-sm' 
                : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <Filter className="h-4 w-4 mr-1.5 text-neutral-500" />
            Categorias
          </button>

          <button
            id="btn-adicionar-mov"
            onClick={abrirModalParaAdicionar}
            className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-850 hover:bg-emerald-900 shadow-md shadow-emerald-900/15 transition focus:outline-none cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5 mr-1.5" />
            Registrar Lançamento
          </button>
        </div>
      </div>

      {/* Dynamic Category Management Panel */}
      {categoriasPainelAberto && (
        <div id="categorias-painel" className="bg-white border border-neutral-200 p-5 rounded-2xl shadow-xs transition duration-200 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-black text-neutral-800">Gerenciador de Categorias</h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">Adicione novas classificações ou remova as personalizadas que não possui lançamentos vinculados.</p>
            </div>
            <button
              onClick={() => setCategoriasPainelAberto(false)}
              className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Form to add */}
            <div className="space-y-3">
              <label className="block text-[11px] font-bold text-neutral-600 uppercase">Nova Categoria</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Ex: Transporte, Impostos..."
                  value={novoCategoriaNome}
                  onChange={(e) => setNovoCategoriaNome(e.target.value)}
                  className="flex-1 text-xs px-3 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800"
                />
                <button
                  type="button"
                  onClick={() => {
                    const nome = novoCategoriaNome.trim();
                    if (!nome) {
                      showToast('Digite um nome para a categoria.', 'error');
                      return;
                    }
                    addCategoria(nome);
                    setNovoCategoriaNome('');
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-850 hover:bg-emerald-900 rounded-lg shadow-sm cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </div>

            {/* List with deletion */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-[11px] font-bold text-neutral-600 uppercase">Categorias Cadastradas</label>
              <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto p-1.5 border border-neutral-100 rounded-xl bg-neutral-50/50">
                {categorias.map(cat => {
                  return (
                    <span 
                      key={cat} 
                      className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-xs font-semibold text-neutral-700 shadow-2xs"
                    >
                      <span>{cat}</span>
                      <button
                        type="button"
                        onClick={() => deleteCategoria(cat)}
                        className="ml-1.5 text-neutral-400 hover:text-rose-600 p-0.5 rounded-sm hover:bg-neutral-100 transition"
                        title={`Excluir categoria ${cat}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. FINANCIAL SUMMARY BAR (HIGHLIGHTS IN PERIOD) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Entradas */}
        <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Entradas Período</span>
            <span className="text-xl font-black text-emerald-700 block">{formataMoeda(totalEntradas)}</span>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        {/* Saidas */}
        <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Saídas Período</span>
            <span className="text-xl font-black text-rose-700 block">{formataMoeda(totalSaidas)}</span>
          </div>
          <div className="p-2.5 bg-rose-50 text-rose-800 rounded-xl">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>

        {/* Saldo Líquido */}
        <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Saldo do Período</span>
            <span className={`text-xl font-black block ${saldoFiltrado >= 0 ? 'text-emerald-900' : 'text-rose-900'}`}>
              {formataMoeda(saldoFiltrado)}
            </span>
          </div>
          <div className={`p-2.5 rounded-xl ${saldoFiltrado >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* 2. ADVANCED FILTERS CARD */}
      <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-xs">
        <div className="flex items-center space-x-2 border-b border-neutral-100 pb-3 mb-4">
          <Filter className="h-4.5 w-4.5 text-neutral-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Filtragem de Registros</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          
          {/* Text input */}
          <div className="col-span-1 sm:col-span-2 md:col-span-1">
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase">Buscar Descrição / Origem</label>
            <div className="relative rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-neutral-400" />
              </div>
              <input
                type="text"
                placeholder="Ex: Frango de corte, leilão..."
                value={filtroTexto}
                onChange={(e) => setFiltroTexto(e.target.value)}
                className="block w-full text-xs pl-8.5 pr-2.5 py-2 border border-neutral-200 rounded-lg bg-neutral-50/50 focus:outline-none focus:ring-1 focus:ring-emerald-800 focus:border-transparent"
              />
            </div>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase">Tipo Lançamento</label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-800"
            >
              <option value="todos">Todos os lançamentos</option>
              <option value="entrada">Entradas (+)</option>
              <option value="saida">Saídas (-)</option>
            </select>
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

          {/* Month Filter */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase">Mês</label>
            <select
              value={filtroMes}
              onChange={(e) => setFiltroMes(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-800"
            >
              <option value="todos">Todos os meses</option>
              <option value="01">Janeiro</option>
              <option value="02">Fevereiro</option>
              <option value="03">Março</option>
              <option value="04">Abril</option>
              <option value="05">Maio</option>
              <option value="06">Junho</option>
              <option value="07">Julho</option>
              <option value="08">Agosto</option>
              <option value="09">Setembro</option>
              <option value="10">Outubro</option>
              <option value="11">Novembro</option>
              <option value="12">Dezembro</option>
            </select>
          </div>

          {/* Year Filter */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase">Ano</label>
            <select
              value={filtroAno}
              onChange={(e) => setFiltroAno(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-800"
            >
              <option value="todos">Todos os anos</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

        </div>
      </div>

      {/* 3. LANÇAMENTOS TABLE CARD */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-xs text-neutral-700">
            <thead className="bg-neutral-50 font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th scope="col" className="px-5 py-3">Tipo</th>
                <th scope="col" className="px-5 py-3">Data</th>
                <th scope="col" className="px-5 py-3">Descrição</th>
                <th scope="col" className="px-5 py-3">Categoria</th>
                <th scope="col" className="px-5 py-3" style={{ width: '130px' }}>Origem / Favorecido</th>
                <th scope="col" className="px-5 py-3 text-right">Valor</th>
                <th scope="col" className="px-5 py-3 text-center" style={{ width: '110px' }}>Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150">
              {movimentacoesFiltradas.map((m) => {
                const colorTipo = m.tipo === 'entrada' ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold';
                const tagBg = m.tipo === 'entrada' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-850';
                
                return (
                  <tr key={m.id} className="hover:bg-neutral-50/50 transition">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${tagBg}`}>
                        {m.tipo === 'entrada' ? 'Entrada' : 'Saída'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap font-medium text-neutral-600 font-mono">
                      {m.data.split('-').reverse().join('/')}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-neutral-800 max-w-[220px]">
                      <div>{m.descricao}</div>
                      {m.observacao && (
                        <div className="text-[10px] text-neutral-400 font-normal mt-0.5 truncate max-w-xs">{m.observacao}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded-lg bg-neutral-100 text-[11px] font-medium text-neutral-600 border border-neutral-200/50">
                        {m.categoria}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-neutral-600 max-w-[130px] truncate">
                      {m.origem}
                    </td>
                    <td className={`px-5 py-3.5 text-right whitespace-nowrap font-mono font-bold text-sm ${colorTipo}`}>
                      {m.tipo === 'entrada' ? '+' : '-'} {formataMoeda(m.valor)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-center">
                      <div className="inline-flex justify-center space-x-1">
                        <button
                          id={`edit-mov-${m.id}`}
                          onClick={() => abrirModalParaEditar(m)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-emerald-800 hover:bg-emerald-50/60 transition"
                          title="Editar lançamento"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          id={`del-mov-${m.id}`}
                          onClick={() => tentarExcluir(m.id, m.despesaLinkId)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-700 hover:bg-rose-50/65 transition"
                          title="Excluir lançamento"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {movimentacoesFiltradas.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400 font-medium">
                    Nenhuma movimentação de caixa encontrada com os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. MODAL DIALOG (ADD/EDIT FIELD) */}
      {modalAberto && (
        <div id="modal-finance" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 bg-emerald-900 text-white">
              <h3 className="font-bold text-md leading-none">
                {editId ? 'Editar Lançamento' : 'Registrar Novo Lançamento'}
              </h3>
              <button 
                onClick={fecharModal} 
                className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Tipo */}
              <div>
                <span className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Tipo de Fluxo <strong className="text-rose-500">*</strong></span>
                <div className="grid grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setTipo('entrada')}
                    className={`flex items-center justify-center p-2.5 rounded-xl text-xs font-bold border transition duration-150 ${
                      tipo === 'entrada' 
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
                        : 'bg-white border-neutral-200 text-neutral-500 hover:bg-neutral-50'
                    }`}
                  >
                    <TrendingUp className="h-4 w-4 mr-1.5" />
                    Entrada (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipo('saida')}
                    className={`flex items-center justify-center p-2.5 rounded-xl text-xs font-bold border transition duration-150 ${
                      tipo === 'saida' 
                        ? 'bg-rose-50 border-rose-300 text-rose-800' 
                        : 'bg-white border-neutral-200 text-neutral-500 hover:bg-neutral-50'
                    }`}
                  >
                    <TrendingDown className="h-4 w-4 mr-1.5" />
                    Saída (-)
                  </button>
                </div>
              </div>

              {/* Data & Valor */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Data <strong className="text-rose-500">*</strong></label>
                  <input
                    type="date"
                    required
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-neutral-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Valor (R$) <strong className="text-rose-500">*</strong></label>
                  <input
                    type="text"
                    required
                    placeholder="0,00"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-neutral-50/50 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Descricao */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Descrição do Lançamento <strong className="text-rose-500">*</strong></label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Venda de gado, compra de fertilizante..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800"
                />
              </div>

              {/* Categoria & Origem */}
              <div className="grid grid-cols-2 gap-4">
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
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Origem / Destino</label>
                  <input
                    type="text"
                    placeholder="Ex: Cooperativa..."
                    value={origem}
                    onChange={(e) => setOrigem(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800"
                  />
                </div>
              </div>

              {/* Observacao */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Anotações / Observações</label>
                <textarea
                  rows={2}
                  placeholder="Informações adicionais importantes..."
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 resize-none"
                />
              </div>

              {/* Action buttons */}
              <div className="flex justify-end space-x-2.5 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={fecharModal}
                  className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-600 hover:bg-neutral-50 transition"
                >
                  Cancelar
                </button>
                <button
                  id="btn-salvar-mov"
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-850 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-900/10 transition"
                >
                  {editId ? 'Atualizar' : 'Salvar Registro'}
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
            <div className="flex items-center space-x-2 px-1 text-rose-700">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-md font-bold">Confirmar Exclusão</h3>
            </div>
            
            <p className="text-xs text-neutral-600 leading-normal">
              Você tem certeza de que deseja excluir este lançamento de caixa permanentemente? 
              Se houver vínculo com despesas, eles poderão ficar descasados. Esta ação é irreversível.
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-neutral-100">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-50 transition"
              >
                Cancelar
              </button>
              <button
                id="btn-confirm-delete"
                onClick={confirmarExclusao}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold transition"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
