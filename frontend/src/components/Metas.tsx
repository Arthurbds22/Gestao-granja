/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Meta, SubAcao, MetaPeriodo, MetaStatus, SubAcaoStatus } from '../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Filter, 
  CheckSquare, 
  Award, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  X,
  Target,
  ListPlus,
  ArrowRight,
  AlertTriangle,
  Info,
  Search
} from 'lucide-react';

export const Metas: React.FC = () => {
  const { 
    metas, 
    addMeta, 
    updateMeta, 
    deleteMeta, 
    currentUser,
    showToast 
  } = useApp();

  // Filters State
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');
  const [filtroPeriodo, setFiltroPeriodo] = useState<string>('todos');

  // Expanded cards state
  const [expandedMetaId, setExpandedMetaId] = useState<string | null>(null);

  // Form (Modal) States
  const [modalAberto, setModalAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prazo, setPrazo] = useState('2026-12-15');
  const [periodo, setPeriodo] = useState<MetaPeriodo>('2º Semestre');
  const [responsavel, setResponsavel] = useState('');
  const [status, setStatus] = useState<MetaStatus>('Em andamento');
  const [observacao, setObservacao] = useState('');
  
  // Custom temp list for sub-actions before final save
  const [subAcoesTemp, setSubAcoesTemp] = useState<SubAcao[]>([]);
  const [novaAcaoDesc, setNovaAcaoDesc] = useState('');
  const [novaAcaoPrazo, setNovaAcaoPrazo] = useState('2026-11-30');

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Constants
  const periodos: MetaPeriodo[] = ['1º Semestre', '2º Semestre', 'Anual'];
  const statuses: MetaStatus[] = ['Não iniciada', 'Em andamento', 'Concluída', 'Atrasada'];

  // Toggle Accordion
  const toggleExpansao = (id: string) => {
    setExpandedMetaId(prev => prev === id ? null : id);
  };

  // 1. FILTERING LOGIC
  const metasFiltradas = metas.filter(m => {
    const matchesTexto = m.titulo.toLowerCase().includes(filtroTexto.toLowerCase()) || 
                         m.descricao.toLowerCase().includes(filtroTexto.toLowerCase()) ||
                         m.responsavel.toLowerCase().includes(filtroTexto.toLowerCase());

    const matchesStatus = filtroStatus === 'todos' || m.status === filtroStatus;
    const matchesPeriodo = filtroPeriodo === 'todos' || m.periodo === filtroPeriodo;

    return matchesTexto && matchesStatus && matchesPeriodo;
  });

  // 2. HELPER METRIC: PROGRESS CALCULATION FOR META
  const calculaProgressoMeta = (meta: Meta): number => {
    if (!meta.acoes || meta.acoes.length === 0) {
      return meta.status === 'Concluída' ? 100 : 0;
    }
    const concluidas = meta.acoes.filter(a => a.status === 'Concluída').length;
    return Math.round((concluidas / meta.acoes.length) * 100);
  };

  // Toggle Sub-Action directly inside view
  const toggleSubActionStatus = (metaId: string, acaoId: string) => {
    const targetMeta = metas.find(m => m.id === metaId);
    if (!targetMeta) return;

    const updatedAcoes = targetMeta.acoes.map(a => {
      if (a.id === acaoId) {
        const nextStatus: SubAcaoStatus = a.status === 'Concluída' ? 'Não iniciada' : 'Concluída';
        return { ...a, status: nextStatus };
      }
      return a;
    });

    // Determine parent Meta Status based on overall checklist
    const completedCount = updatedAcoes.filter(a => a.status === 'Concluída').length;
    let computedParentStatus: MetaStatus = targetMeta.status;

    if (completedCount === updatedAcoes.length && updatedAcoes.length > 0) {
      computedParentStatus = 'Concluída';
    } else if (completedCount > 0 && targetMeta.status === 'Não iniciada') {
      computedParentStatus = 'Em andamento';
    }

    updateMeta(metaId, {
      acoes: updatedAcoes,
      status: computedParentStatus
    });

    showToast('Status da sub-ação atualizado! Progresso recalculado.', 'success');
  };

  // SubAcao Temp control inside modal:
  const adicionarAcaoTemp = () => {
    if (!novaAcaoDesc.trim()) {
      showToast('Por favor, informe uma descrição detalhada da ação a realizar.', 'error');
      return;
    }

    const freshAcao: SubAcao = {
      id: `act-${Math.random().toString(36).substring(2, 9)}`,
      descricao: novaAcaoDesc.trim(),
      prazo: novaAcaoPrazo,
      status: 'Não iniciada'
    };

    setSubAcoesTemp(prev => [...prev, freshAcao]);
    setNovaAcaoDesc('');
  };

  const removerAcaoTemp = (id: string) => {
    setSubAcoesTemp(prev => prev.filter(item => item.id !== id));
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!titulo.trim() || !prazo || !responsavel.trim()) {
      showToast('Por favor, preencha as informações obrigatórias da Meta (Título, Prazo e Responsável).', 'error');
      return;
    }

    const payload = {
      titulo: titulo.trim(),
      descricao: descricao.trim() || 'Acometer melhorias estruturais.',
      dataCriacao: editId ? metas.find(m => m.id === editId)?.dataCriacao || '2026-06-14' : '2026-06-14',
      prazo,
      periodo,
      responsavel: responsavel.trim(),
      status,
      acoes: subAcoesTemp,
      observacao: observacao.trim()
    };

    if (editId) {
      updateMeta(editId, payload);
    } else {
      addMeta(payload);
    }

    fecharModal();
  };

  const abrirModalParaAdicionar = () => {
    setEditId(null);
    setTitulo('');
    setDescricao('');
    setPrazo('2026-12-15');
    setPeriodo('2º Semestre');
    setResponsavel('Sonia Camatti');
    setStatus('Em andamento');
    setObservacao('');
    setSubAcoesTemp([]);
    setNovaAcaoDesc('');
    setModalAberto(true);
  };

  const abrirModalParaEditar = (m: Meta) => {
    setEditId(m.id);
    setTitulo(m.titulo);
    setDescricao(m.descricao);
    setPrazo(m.prazo);
    setPeriodo(m.periodo);
    setResponsavel(m.responsavel);
    setStatus(m.status);
    setObservacao(m.observacao);
    setSubAcoesTemp(m.acoes || []);
    setNovaAcaoDesc('');
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditId(null);
  };

  const tentarExcluir = (id: string) => {
    if (currentUser?.perfil !== 'Administrador') {
      showToast('Ação restrita! Usuários com perfil de "Operador" não têm permissão para deletar metas do planejamento anual.', 'error');
      return;
    }
    setConfirmDeleteId(id);
  };

  const confirmarExclusao = () => {
    if (confirmDeleteId) {
      deleteMeta(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div id="metas-view" className="space-y-6 font-sans">
      
      {/* Header View */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-800 tracking-tight flex items-center">
            <CheckSquare className="h-6.5 w-6.5 mr-1.5 text-emerald-850" />
            Controle de Metas e Planejamentos
          </h2>
          <p className="text-xs text-neutral-500 mt-1">Definição, distribuição de responsabilidade e checklists de conformidade técnica da fazenda.</p>
        </div>

        <button
          id="btn-adicionar-meta"
          onClick={abrirModalParaAdicionar}
          className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-850 hover:bg-emerald-900 shadow-md transition cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5 mr-1.5" />
          Configurar Nova Meta
        </button>
      </div>

      {/* 1. KEY FILTERS AREA */}
      <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-xs">
        <div className="flex items-center space-x-2 border-b border-neutral-100 pb-3 mb-4">
          <Filter className="h-4.5 w-4.5 text-neutral-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Filtragem de Atividades</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Keyword search */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase leading-none font-sans">Foco da Atração / Responsável</label>
            <div className="relative rounded-lg shadow-xs mt-1.5">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-neutral-400" />
              </div>
              <input
                type="text"
                placeholder="Ex: Certificações, Sonia..."
                value={filtroTexto}
                onChange={(e) => setFiltroTexto(e.target.value)}
                className="block w-full text-xs pl-8.5 pr-2.5 py-2 border border-neutral-200 rounded-lg bg-neutral-50/50 focus:outline-none focus:ring-1 focus:ring-emerald-800"
              />
            </div>
          </div>

          {/* Status Select */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase leading-none">Status Geral da Meta</label>
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none mt-1.5"
            >
              <option value="todos">Todos Status</option>
              {statuses.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Period Filter */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase leading-none">Período de Planejamento</label>
            <select
              value={filtroPeriodo}
              onChange={(e) => setFiltroPeriodo(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none mt-1.5"
            >
              <option value="todos">Todos os Períodos</option>
              {periodos.map(per => (
                <option key={per} value={per}>{per}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* 2. MAIN METAS CHECKLIST GRIDS (ACCORDIONS) */}
      <div className="space-y-4">
        {metasFiltradas.map((meta) => {
          const progress = calculaProgressoMeta(meta);
          const isExpanded = expandedMetaId === meta.id;

          // Status colors
          let statusColor = 'bg-neutral-100 text-neutral-700';
          if (meta.status === 'Concluída') {
            statusColor = 'bg-emerald-100 text-emerald-850';
          } else if (meta.status === 'Em andamento') {
            statusColor = 'bg-amber-100 text-amber-900';
          } else if (meta.status === 'Atrasada') {
            statusColor = 'bg-rose-100 text-rose-900 font-bold';
          }

          return (
            <div 
              key={meta.id} 
              className="bg-white border border-neutral-200 rounded-2xl shadow-xs overflow-hidden hover:border-neutral-300 transition duration-200"
            >
              {/* Card Visible Header Bar */}
              <div 
                className="p-5.5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none"
                onClick={() => toggleExpansao(meta.id)}
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${statusColor}`}>
                      {meta.status}
                    </span>
                    <span className="inline-block px-2 py-0.5 rounded-md bg-neutral-100 text-[10px] font-bold text-neutral-500 font-mono">
                      {meta.periodo}
                    </span>
                  </div>

                  <h3 className="text-md font-bold text-neutral-850 leading-snug tracking-tight truncate">
                    {meta.titulo}
                  </h3>

                  <p className="text-xs text-neutral-450 truncate">
                    Resp: <strong>{meta.responsavel}</strong> • Prazo de entrega: <strong>{meta.prazo.split('-').reverse().join('/')}</strong>
                  </p>
                </div>

                {/* Progress Circle & Accordion Trigger indicators */}
                <div className="flex items-center space-x-6">
                  {/* Progress Indicator */}
                  <div className="flex items-center space-x-3 text-right">
                    <div>
                      <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none">Ações</span>
                      <strong className="block text-sm text-neutral-700 mt-0.5">
                        {meta.acoes.filter(a => a.status === 'Concluída').length}/{meta.acoes.length}
                      </strong>
                    </div>
                    {/* Ring meter */}
                    <div className="relative h-11 w-11 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90">
                        <circle cx="22" cy="22" r="18" fill="none" stroke="#f4f4f5" strokeWidth="4.5" />
                        <circle 
                          cx="22" cy="22" r="18" fill="none" stroke="#047857" strokeWidth="4.5"
                          strokeDasharray={2 * Math.PI * 18}
                          strokeDashoffset={2 * Math.PI * 18 * (1 - progress / 100)}
                          strokeLinecap="round"
                          className="transition-all duration-300"
                        />
                      </svg>
                      <span className="absolute text-[10px] items-center font-black text-emerald-950">{progress}%</span>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center space-x-2.5" onClick={e => e.stopPropagation()}>
                    <button
                      id={`edit-met-${meta.id}`}
                      onClick={() => abrirModalParaEditar(meta)}
                      className="p-1.5 rounded-lg text-neutral-450 hover:text-emerald-850 hover:bg-emerald-50 transition"
                      title="Editar meta"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      id={`del-met-${meta.id}`}
                      onClick={() => tentarExcluir(meta.id)}
                      className="p-1.5 rounded-lg text-neutral-450 hover:text-rose-700 hover:bg-rose-50 transition"
                      title="Apagar meta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => toggleExpansao(meta.id)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-50"
                    >
                      {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </button>
                  </div>

                </div>
              </div>

              {/* Accordion Expanded Drawer (Child actions checklist) */}
              {isExpanded && (
                <div className="px-5.5 pb-6 border-t border-neutral-100 bg-neutral-50/25 animate-in slide-in-from-top-4 duration-200">
                  <div className="py-4 space-y-4">
                    
                    {/* Meta detailed description */}
                    <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60 shadow-xxs">
                      <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-widest leading-none mb-1.5">Meta escopo principal</h4>
                      <p className="text-xs text-neutral-700 leading-relaxed font-sans">{meta.descricao}</p>
                      {meta.observacao && (
                        <div className="mt-2.5 pt-2 border-t border-neutral-100 text-[10px] text-neutral-450">
                          <strong>Anotações Adicionais:</strong> {meta.observacao}
                        </div>
                      )}
                    </div>

                    {/* Milestones checklist list header */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-bold text-neutral-400 uppercase tracking-widest px-1">
                        <span>Ações Necessárias (Clique para concluir)</span>
                        <span>Prazo</span>
                      </div>

                      {meta.acoes && meta.acoes.length > 0 ? (
                        <div className="space-y-1.5">
                          {meta.acoes.map((acao) => {
                            const isDone = acao.status === 'Concluída';
                            return (
                              <div 
                                id={`action-item-${acao.id}`}
                                key={acao.id}
                                onClick={() => toggleSubActionStatus(meta.id, acao.id)}
                                className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                                  isDone 
                                    ? 'bg-emerald-50/25 border-emerald-100 text-neutral-550' 
                                    : 'bg-white border-neutral-200 text-neutral-800 hover:bg-neutral-50/50'
                                }`}
                              >
                                <div className="flex items-center space-x-3 min-w-0">
                                  <div className={`h-4.5 w-4.5 rounded-md border flex items-center justify-center ${
                                    isDone 
                                      ? 'bg-emerald-800 border-emerald-800 text-amber-300' 
                                      : 'border-neutral-300 bg-white'
                                  }`}>
                                    {isDone && <CheckSquare className="h-3 w-3" />}
                                  </div>
                                  <span className={`text-xs font-semibold truncate ${isDone ? 'line-through text-neutral-400' : ''}`}>
                                    {acao.descricao}
                                  </span>
                                </div>

                                <span className={`text-[10px] font-mono whitespace-nowrap px-2 py-0.5 rounded-md ${
                                  isDone ? 'bg-emerald-50/50 text-emerald-700' : 'bg-neutral-100 text-neutral-550'
                                }`}>
                                  {acao.prazo.split('-').reverse().join('/')}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-6 bg-white border border-neutral-200/60 rounded-xl text-[11px] text-neutral-400 font-medium">
                          Nenhuma ação específica delimitada. Crie objetivos operacionais sob as propriedades editáveis desta meta.
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              )}

            </div>
          );
        })}

        {metasFiltradas.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-neutral-300 text-neutral-400 font-medium">
            Nenhuma meta encontrada com os filtros selecionados.
          </div>
        )}
      </div>

      {/* 3. FULL MODAL DIALOG: META BUILDER AND NESTED ACTIONS */}
      {modalAberto && (
        <div id="modal-meta" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
            
            {/* Header */}
            <div className="flex items-center justify-between p-5 bg-emerald-900 text-white">
              <h3 className="font-bold text-md leading-none">
                {editId ? 'Ficha e Ajustes de Metas' : 'Cadastrar Nova Meta'}
              </h3>
              <button onClick={fecharModal} className="p-1 rounded bg-emerald-800 text-emerald-100 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              
              {/* Target default template help */}
              {!editId && (
                <div className="p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-[11px] text-emerald-900 leading-normal flex items-start">
                  <Target className="h-4.5 w-4.5 text-emerald-800 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Instrução de Sub-Ações:</strong> Você pode adicionar múltiplos marcos específicos (milestones) dentro de uma única meta para ter um acompanhamento percentual preciso do progresso.
                  </div>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Título da Meta <strong className="text-rose-500">*</strong></label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Obter SIF nos aviários, Melhorar qualidade genética..."
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 bg-neutral-50/30"
                />
              </div>

              {/* Descricao */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Detalhes / Escopo</label>
                <textarea
                  rows={2}
                  placeholder="Por que essa meta existe? O que pretendemos alcançar..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-800 resize-none bg-neutral-50/10"
                />
              </div>

              {/* Responsavel & Prazo */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Responsável <strong className="text-rose-500">*</strong></label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Nome do veterinário, produtor..."
                    value={responsavel}
                    onChange={(e) => setResponsavel(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Prazo de Encerramento <strong className="text-rose-500">*</strong></label>
                  <input
                    type="date"
                    required
                    value={prazo}
                    onChange={(e) => setPrazo(e.target.value)}
                    className="block w-full text-xs px-1.5 py-2 border border-neutral-200 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              {/* Periodo & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase font-sans">Período de Planejamento</label>
                  <select
                    value={periodo}
                    onChange={(e) => setPeriodo(e.target.value as MetaPeriodo)}
                    className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none"
                  >
                    {periodos.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase font-sans">Status Inicial</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as MetaStatus)}
                    className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none"
                  >
                    {statuses.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* sub-acoes builder section */}
              <div className="border border-neutral-200 rounded-xl p-4.5 space-y-3.5 bg-neutral-50/50">
                <span className="block text-xs font-extrabold text-neutral-700 uppercase tracking-wider flex items-center">
                  <ListPlus className="h-4 w-4 mr-1 text-emerald-850" />
                  Cadastrar Ações Correlacionadas ({subAcoesTemp.length})
                </span>

                {/* Sub-Acoes List Display */}
                {subAcoesTemp.length > 0 && (
                  <div className="space-y-1.5 max-h-[150px] overflow-y-auto border border-neutral-200 rounded-lg bg-white p-2">
                    {subAcoesTemp.map((sub, keyIdx) => (
                      <div key={sub.id} className="flex justify-between items-center text-[11px] p-2 bg-neutral-50 rounded-lg">
                        <span className="font-semibold text-neutral-800 truncate max-w-[200px]" title={sub.descricao}>
                          {keyIdx + 1}. {sub.descricao}
                        </span>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <span className="font-mono text-[9px] text-neutral-450">{sub.prazo.split('-').reverse().join('/')}</span>
                          <button
                            type="button"
                            onClick={() => removerAcaoTemp(sub.id)}
                            className="p-1 rounded bg-transparent hover:bg-rose-50 text-rose-700 font-bold"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline adder tool */}
                <div className="pt-2 border-t border-dashed border-neutral-250 flex flex-col sm:flex-row sm:items-end gap-2 text-xs">
                  <div className="flex-1">
                    <label className="block text-[10px] text-neutral-450 font-bold uppercase mb-1">Ação específica</label>
                    <input
                      type="text"
                      placeholder="Ex: Aquisição do material epóxi..."
                      value={novaAcaoDesc}
                      onChange={(e) => setNovaAcaoDesc(e.target.value)}
                      className="block w-full text-xs px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white"
                    />
                  </div>
                  <div className="w-full sm:w-[120px]">
                    <label className="block text-[10px] text-neutral-450 font-bold uppercase mb-1">A prazo</label>
                    <input
                      type="date"
                      value={novaAcaoPrazo}
                      onChange={(e) => setNovaAcaoPrazo(e.target.value)}
                      className="block w-full text-xs px-1.5 py-1.5 border border-neutral-200 rounded-lg bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={adicionarAcaoTemp}
                    className="p-2.5 bg-emerald-850 text-white rounded-lg hover:bg-emerald-900 transition flex items-center justify-center font-bold"
                    title="Adicionar ação"
                  >
                    Adicionar
                  </button>
                </div>
              </div>

              {/* Observacao */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase font-sans">Anotações Diversas</label>
                <textarea
                  rows={2}
                  placeholder="Dificuldades previstas, custos estimados..."
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none"
                />
              </div>

              {/* Footer action buttons */}
              <div className="flex justify-end space-x-2.5 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={fecharModal}
                  className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-600"
                >
                  Cancelar
                </button>
                <button
                  id="btn-salvar-meta"
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-850 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md transition animate-pulse"
                >
                  {editId ? 'Salvar Alterações' : 'Averbar Meta'}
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
            <div className="flex items-center space-x-2 text-rose-700 bg-rose-50/50 p-2.5 rounded-lg border border-rose-100 mb-2">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-sm font-bold">Confirma Exclusão de Meta</h3>
            </div>
            
            <p className="text-xs text-neutral-600 leading-normal font-sans">
              A exclusão deletará a meta e todas as suas ações aninhadas preventivas de forma permanente das pastagens e relatórios. 
              Deseja continuar?
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-neutral-100">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-650"
              >
                Cancelar
              </button>
              <button
                id="btn-confirm-delete"
                onClick={confirmarExclusao}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold transition"
              >
                Sim, Deletar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
