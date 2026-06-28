/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { EpiEntrega } from '../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Filter, 
  Search, 
  ShieldCheck, 
  Printer, 
  X,
  User,
  CheckCircle,
  FileText,
  AlertTriangle,
  FileCheck
} from 'lucide-react';

export const Epis: React.FC = () => {
  const { 
    epis, 
    addEpi, 
    updateEpi, 
    deleteEpi, 
    currentUser, 
    propriedade,
    showToast 
  } = useApp();

  // Filter States
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroEpi, setFiltroEpi] = useState('todos');
  const [filtroFuncionario, setFiltroFuncionario] = useState('todos');

  // Register Form States
  const [modalAberto, setModalAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [funcionario, setFuncionario] = useState('');
  const [data, setData] = useState('2026-06-14');
  const [epiNome, setEpiNome] = useState('Luvas descartáveis');
  const [quantidade, setQuantidade] = useState('1');
  const [ca, setCa] = useState('');
  const [observacao, setObservacao] = useState('');
  const [confirmado, setConfirmado] = useState(true);

  // Print State (Interactive digital print receipt)
  const [printEpiItem, setPrintEpiItem] = useState<EpiEntrega | null>(null);

  // Deletion Confirm State
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Standard lists
  const listEpisBase = [
    'Camisa de Manga Longa Fator UV',
    'Calça de brim reforçada',
    'Máscara respiradora PFF2',
    'Óculos de proteção antiembaçante',
    'Respirador facial panorâmico',
    'Luvas descartáveis de nitrila',
    'Botas de borracha PVC cano longo',
    'Capacete contra impactos',
    'Cinto de segurança com talabarte'
  ];

  const funcionariosUnicos = Array.from(new Set(epis.map(e => e.funcionario)));

  // 1. FILTERING LOGIC
  const episFiltrados = epis.filter(e => {
    const matchesTexto = e.funcionario.toLowerCase().includes(filtroTexto.toLowerCase()) || 
                         e.ca.toLowerCase().includes(filtroTexto.toLowerCase());
    
    const matchesEpi = filtroEpi === 'todos' || e.epiNome === filtroEpi;
    const matchesFuncionario = filtroFuncionario === 'todos' || e.funcionario === filtroFuncionario;

    return matchesTexto && matchesEpi && matchesFuncionario;
  });

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!funcionario.trim() || !data || !epiNome) {
      showToast('Por favor, indique no mínimo o Funcionário, a Data e o Nome do EPI entregue.', 'error');
      return;
    }

    const qtdNumeric = parseInt(quantidade, 10);
    if (isNaN(qtdNumeric) || qtdNumeric <= 0) {
      showToast('A quantidade entregue do equipamento deve ser um número inteiro superior a zero.', 'error');
      return;
    }

    const payload = {
      funcionario: funcionario.trim(),
      cargo: '',
      data,
      epiNome,
      quantidade: qtdNumeric,
      ca: ca.trim() || 'C.A Pendente',
      observacao: observacao.trim(),
      confirmado,
      dataConfirmacao: confirmado ? data : undefined
    };

    if (editId) {
      updateEpi(editId, payload);
    } else {
      addEpi(payload);
    }

    fecharModal();
  };

  const abrirModalParaAdicionar = () => {
    setEditId(null);
    setFuncionario('');
    setData('2026-06-14');
    setEpiNome('Luvas descartáveis de nitrila');
    setQuantidade('1');
    setCa('');
    setObservacao('');
    setConfirmado(true);
    setModalAberto(true);
  };

  const abrirModalParaEditar = (e: EpiEntrega) => {
    setEditId(e.id);
    setFuncionario(e.funcionario);
    setData(e.data);
    setEpiNome(e.epiNome);
    setQuantidade(e.quantidade.toString());
    setCa(e.ca);
    setObservacao(e.observacao);
    setConfirmado(e.confirmado);
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditId(null);
  };

  const tentarExcluir = (id: string) => {
    if (currentUser?.perfil !== 'Administrador') {
      showToast('Ação restrita! Usuários com perfil de "Operador" não possuem permissões para apagar as entregas históricas de EPI.', 'error');
      return;
    }
    setConfirmDeleteId(id);
  };

  const confirmarExclusao = () => {
    if (confirmDeleteId) {
      deleteEpi(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  const assinarEpiNoAto = (item: EpiEntrega) => {
    const hoje = new Date().toISOString().split('T')[0];
    updateEpi(item.id, {
      confirmado: true,
      dataConfirmacao: hoje
    });
    showToast(`Assinatura eletrônica averbada com sucesso para o trabalhador ${item.funcionario}.`, 'success');
  };

  return (
    <div id="epis-view" className="space-y-6 font-sans">
      
      {/* Header View */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-800 tracking-tight flex items-center">
            <ShieldCheck className="h-6.5 w-6.5 mr-1.5 text-emerald-850" />
            Controle de EPIs (Equipamentos de Proteção)
          </h2>
          <p className="text-xs text-neutral-505 mt-1">Gestão de termos de entrega de equipamentos preventivos sob conformidade da NR-6.</p>
        </div>

        <button
          id="btn-adicionar-epi"
          onClick={abrirModalParaAdicionar}
          className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-850 hover:bg-emerald-900 shadow-md transition cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5 mr-1.5" />
          Registrar Entrega de EPI
        </button>
      </div>

      {/* 1. EPI SEARCH BAR AND ADVANCED FILTERS */}
      <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-xs">
        <div className="flex items-center space-x-2 border-b border-neutral-100 pb-3 mb-4">
          <Filter className="h-4.5 w-4.5 text-neutral-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Filtragem e Auditoria</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Text search */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase font-sans">Buscar Trabalho / C.A</label>
            <div className="relative rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-neutral-400" />
              </div>
              <input
                type="text"
                placeholder="Ex: João, CA-18542..."
                value={filtroTexto}
                onChange={(e) => setFiltroTexto(e.target.value)}
                className="block w-full text-xs pl-8.5 pr-2.5 py-2 border border-neutral-200 rounded-lg bg-neutral-50/50 focus:outline-none focus:ring-1 focus:ring-emerald-800"
              />
            </div>
          </div>

          {/* Employee unique list */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase font-sans">Filtrar por Funcionário</label>
            <select
              value={filtroFuncionario}
              onChange={(e) => setFiltroFuncionario(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none"
            >
              <option value="todos">Todos colaboradores</option>
              {funcionariosUnicos.map(func => (
                <option key={func} value={func}>{func}</option>
              ))}
            </select>
          </div>

          {/* Base EPI Selector */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase">EPI Selecionado</label>
            <select
              value={filtroEpi}
              onChange={(e) => setFiltroEpi(e.target.value)}
              className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none"
            >
              <option value="todos">Todos Equipamentos</option>
              {listEpisBase.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* 2. SUMMARY OF DELIVERIES TABLE CARD */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-neutral-100 bg-neutral-50/20 flex justify-between items-center">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Histórico de Movimentação no Almoxarifado</h4>
          <span className="text-[10px] text-neutral-450 font-mono font-bold">Total filtrado: {episFiltrados.length} entradas</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-xs text-neutral-700">
            <thead className="bg-neutral-50 font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th scope="col" className="px-5 py-3">Funcionário</th>
                <th scope="col" className="px-5 py-3">Data Entrega</th>
                <th scope="col" className="px-5 py-3">Equipamento EPI</th>
                <th scope="col" className="px-5 py-3 text-center">Quantidade</th>
                <th scope="col" className="px-5 py-3">C.A Equipamento</th>
                <th scope="col" className="px-5 py-3 text-center">Assinatura</th>
                <th scope="col" className="px-5 py-3 text-center" style={{ width: '130px' }}>Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150">
              {episFiltrados.map((item) => {
                return (
                  <tr key={item.id} className="hover:bg-neutral-50/50 transition">
                    <td className="px-5 py-3.5 font-bold text-neutral-800">
                      {item.funcionario}
                    </td>
                    <td className="px-5 py-3.5 text-neutral-550 font-mono">
                      {item.data.split('-').reverse().join('/')}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-neutral-750">
                      {item.epiNome}
                    </td>
                    <td className="px-5 py-3.5 text-center font-bold font-mono">
                      {item.quantidade} un
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap font-mono font-medium">
                      <span className="bg-neutral-100 border border-neutral-200/50 px-2 py-0.5 rounded-md text-neutral-600">
                        {item.ca}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                      {item.confirmado ? (
                        <button
                          id={`btn-toggle-sign-${item.id}`}
                          onClick={() => {
                            updateEpi(item.id, { confirmado: false });
                            showToast('Assinatura removida.', 'info');
                          }}
                          className="inline-flex items-center justify-center p-1.5 rounded-full bg-emerald-50 text-emerald-850 hover:bg-emerald-100 border border-emerald-200/80 transition cursor-pointer"
                          title="Assinado. Clique para alterar."
                        >
                          <CheckCircle className="h-4.5 w-4.5 text-emerald-600" />
                        </button>
                      ) : (
                        <button
                          id={`btn-sign-${item.id}`}
                          onClick={() => {
                            updateEpi(item.id, { confirmado: true, dataConfirmacao: '2026-06-14' });
                            showToast('Assinatura confirmada com sucesso.', 'success');
                          }}
                          className="inline-flex items-center justify-center p-1.5 rounded-full bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200/85 transition cursor-pointer"
                          title="Pendente. Clique para assinar."
                        >
                          <X className="h-4.5 w-4.5 text-rose-500" />
                        </button>
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-center">
                      <div className="inline-flex justify-center space-x-1">
                        <button
                          id={`print-epi-${item.id}`}
                          onClick={() => setPrintEpiItem(item)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-emerald-800 hover:bg-emerald-50 transition"
                          title="Imprimir Recibo de Entrega"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          id={`edit-epi-${item.id}`}
                          onClick={() => abrirModalParaEditar(item)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-emerald-800 hover:bg-emerald-50 transition"
                          title="Editar registro"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          id={`del-epi-${item.id}`}
                          onClick={() => tentarExcluir(item.id)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-700 hover:bg-rose-50 transition"
                          title="Excluir registro"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {episFiltrados.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400 font-medium font-sans">
                    Nenhum comprovante de entrega de EPI localizado nos critérios de busca.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. MODAL DIALOG: REGISTER NEW DELIVERY */}
      {modalAberto && (
        <div id="modal-epi" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="flex items-center justify-between p-5 bg-emerald-900 text-white">
              <h3 className="font-bold text-md leading-none">
                {editId ? 'Atualizar Entrega de EPI' : 'Registrar Entrega de EPI'}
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
              
              {/* Employee */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase font-sans">Funcionário Trabalhador <strong className="text-rose-500">*</strong></label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo..."
                  value={funcionario}
                  onChange={(e) => setFuncionario(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none bg-neutral-50/50"
                />
              </div>

              {/* Date & Quantidade */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Data da Entrega <strong className="text-rose-500">*</strong></label>
                  <input
                    type="date"
                    required
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Qtd Entregue</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantidade}
                    onChange={(e) => setQuantidade(e.target.value)}
                    className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              {/* EPI selector */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Equipamento (EPI) <strong className="text-rose-500">*</strong></label>
                <select
                  value={epiNome}
                  onChange={(e) => setEpiNome(e.target.value)}
                  className="block w-full text-xs py-2 border border-neutral-200 rounded-lg bg-white focus:outline-none"
                >
                  {listEpisBase.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              {/* CA do equipamento */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Código C.A (Certificado de Aprovação MTE)</label>
                <input
                  type="text"
                  placeholder="Ex: CA-32594..."
                  value={ca}
                  onChange={(e) => setCa(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none"
                />
              </div>

              {/* Observaçoes */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Observações Almoxarifado</label>
                <textarea
                  rows={2}
                  placeholder="Indicar tamanho, validade ou observações de manuseio no aviário/granja..."
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  className="block w-full text-xs px-2.5 py-2 border border-neutral-200 rounded-lg focus:outline-none bg-neutral-50/20 resize-none"
                />
              </div>

              {/* Confirm Signature box */}
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between text-xs">
                <span className="font-semibold text-neutral-700">Comprovar Assinatura Digital</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmado}
                    onChange={(e) => setConfirmado(e.target.checked)}
                    className="h-4 w-4 rounded-md border-neutral-300 text-emerald-800 focus:ring-emerald-500"
                  />
                  <span className="ml-2 text-xs font-bold text-emerald-900">Aprovado</span>
                </label>
              </div>

              {/* Buttons */}
              <div className="flex justify-end space-x-2.5 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={fecharModal}
                  className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-600"
                >
                  Cancelar
                </button>
                <button
                  id="btn-salvar-epi"
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-850 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-900/10 transition"
                >
                  {editId ? 'Atualizar' : 'Registrar'}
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
              <h3 className="text-md font-bold">Confirma Exclusão de EPI</h3>
            </div>
            
            <p className="text-xs text-neutral-600 leading-normal font-sans">
              A exclusão removerá o registro permanente de entrega desse EPI dos demonstrativos de fiscalização e históricos. 
              Tem certeza que deseja avançar?
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-neutral-100">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-600"
              >
                Cancelar
              </button>
              <button
                id="btn-confirm-delete"
                onClick={confirmarExclusao}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold transition"
              >
                Sim, Remover
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINT LEGAL RECEIPT OVERLAY (NR-6 TERMS) */}
      {printEpiItem && (
        <div id="modal-term-preview" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-neutral-300 max-w-2xl w-full text-xs text-neutral-800 animate-in fade-in zoom-in-95 font-sans my-8">
            
            {/* Header Controls */}
            <div className="flex items-center justify-between p-4.5 bg-neutral-900 text-white">
              <span className="font-bold flex items-center">
                <FileCheck className="h-4.5 w-4.5 text-amber-300 mr-1.5" />
                Dossiê Fiscal - Ficha de EPI (NR-6)
              </span>
              <div className="flex justify-end items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center justify-center px-3 py-1.5 bg-emerald-800 text-white rounded-lg text-[11px] font-bold hover:bg-emerald-700 transition cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 mr-1" />
                  Imprimir Documento
                </button>
                <button
                  onClick={() => setPrintEpiItem(null)}
                  className="p-1 rounded bg-neutral-800 text-neutral-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Print Area Preview */}
            <div className="p-8 space-y-6 print-container bg-white" id="legal-print-sheet">
              
              {/* Report Header Logo */}
              <div className="flex justify-between items-start border-b border-neutral-300 pb-5">
                <div>
                  <h3 className="text-[17px] font-black uppercase text-emerald-950">{propriedade.nome}</h3>
                  <p className="text-[10px] text-neutral-500 font-medium">Responsável: {propriedade.responsavel}</p>
                  <p className="text-[10px] text-neutral-500 font-medium">Localidade: {propriedade.cidade} - {propriedade.estado}</p>
                </div>
                <div className="text-right text-[10px] text-neutral-450 uppercase tracking-widest font-bold">
                  Recibo de Entrega Individual
                </div>
              </div>

              {/* Statement */}
              <div className="space-y-3">
                <h4 className="text-center font-bold text-sm uppercase text-neutral-800 border-y border-neutral-200 py-1.5 bg-neutral-55 pt-2">
                  TERMO DE COMPROMISSO E RECEBIMENTO DE EQUIPAMENTO DE PROTEÇÃO INDIVIDUAL (EPI)
                </h4>
                <p className="leading-relaxed text-neutral-700 text-[11px]">
                  Declaramos, para os devidos fins legais, em conformidade com o disposto na 
                  <strong> Norma Regulamentadora 6 (NR-6)</strong>, aprovada pela Portaria MTE n.º 3.214, que o trabalhador 
                  abaixo qualificado recebeu desta propriedade rural os seguintes Equipamentos de Proteção Individual, 
                  obrigando-se a utilizá-los corretamente durante as jornadas, higienizá-los, guardá-los e comunicar 
                  imediatamente qualquer dano, defeito ou extravio sob pena de penalizações contratuais.
                </p>
              </div>

              {/* Employee qualifiers */}
              <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200">
                <div>
                  <span className="block text-[10px] font-bold text-neutral-450 uppercase leading-none">Colaborador Recebedor</span>
                  <span className="block text-xs font-black text-neutral-850 mt-1">{printEpiItem.funcionario}</span>
                </div>
              </div>

              {/* Items qualifier Table */}
              <table className="min-w-full divide-y divide-neutral-300 border border-neutral-200 text-left">
                <thead className="bg-neutral-50 font-bold uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-3 py-2 text-[10px]">Data Entrega</th>
                    <th className="px-3 py-2 text-[10px]">Especificação do EPI</th>
                    <th className="px-3 py-2 text-[10px] text-center">Quantidade</th>
                    <th className="px-3 py-2 text-[10px]">MTE C.A (Certificado)</th>
                    <th className="px-3 py-2 text-[10px]">Anotação Técnica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 font-medium">
                  <tr>
                    <td className="px-3 py-2.5 font-mono">{printEpiItem.data.split('-').reverse().join('/')}</td>
                    <td className="px-3 py-2.5 font-extrabold text-neutral-800">{printEpiItem.epiNome}</td>
                    <td className="px-3 py-2.5 text-center font-bold">{printEpiItem.quantidade} UN</td>
                    <td className="px-3 py-2.5 font-mono">{printEpiItem.ca}</td>
                    <td className="px-3 py-2.5 text-neutral-500 italic font-mono">{printEpiItem.observacao || 'Uso rotineiro na granja.'}</td>
                  </tr>
                </tbody>
              </table>

              {/* Dedication Clause */}
              <div className="space-y-6 pt-4 text-[10px] text-neutral-600 leading-relaxed font-sans border-t border-neutral-150">
                <p>
                  O empregado declara estar ciente de suas obrigações indicadas no Artigo 158 da Consolidação das Leis do Trabalho (CLT), 
                  parágrafo único, comprometendo-se ao uso adequado, guarda cuidadosa e substituição periódica.
                </p>
                <p>
                  Chapecó - SC, ____ de ________________ de 2026.
                </p>
              </div>

              {/* Signatures lines */}
              <div className="grid grid-cols-2 gap-12 pt-14 text-center">
                <div className="space-y-1.5">
                  <div className="border-t border-neutral-400 w-full mx-auto" />
                  <span className="block text-[9px] uppercase font-bold text-neutral-500">{propriedade.nome || 'Sonia Camatti'}</span>
                  <span className="block text-[8px] text-neutral-400 leading-none">REPRESENTANTE LEGAL</span>
                </div>

                <div className="space-y-1.5">
                  {printEpiItem.confirmado ? (
                    <div className="text-[10px] text-emerald-800 font-extrabold italic text-center pb-1">
                      [ ASSINADO ELETRONICAMENTE ]
                    </div>
                  ) : (
                    <div className="h-4" />
                  )}
                  <div className="border-t border-neutral-400 w-full mx-auto" />
                  <span className="block text-[9px] uppercase font-bold text-neutral-500">{printEpiItem.funcionario}</span>
                  <span className="block text-[8px] text-neutral-400 leading-none">ASSINATURA DO TRABALHADOR</span>
                </div>
              </div>

            </div>

            {/* Footer tips */}
            <div className="p-4 border-t border-neutral-100 bg-neutral-50 flex items-center justify-between text-[10px] text-neutral-500">
              <span className="flex items-center">
                <User className="h-3.5 w-3.5 mr-1 text-neutral-400" />
                Vias impressas destinadas à pasta física de arquivos do funcionário.
              </span>
              <button
                onClick={() => setPrintEpiItem(null)}
                className="font-bold text-emerald-800 hover:text-emerald-950 border border-neutral-200 hover:bg-neutral-100 px-3 py-1 rounded-lg"
              >
                Voltar à lista
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
