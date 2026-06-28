/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  FileText, 
  Calendar, 
  Download, 
  PiggyBank, 
  Building2
} from 'lucide-react';

export const Relatorios: React.FC = () => {
  const { 
    movimentacoes, 
    despesas, 
    propriedade,
    showToast 
  } = useApp();

  // Filters State
  const [dataInicio, setDataInicio] = useState('2026-05-01');
  const [dataFim, setDataFim] = useState('2026-06-30');
  
  // Selected Report Type State
  // Types: 'financeiro' | 'despesas' | 'mensal'
  const [tipoRelatorio, setTipoRelatorio] = useState<string>('mensal');

  // Utility helpers
  const formataMoeda = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const parseData = (dStr: string) => new Date(dStr + 'T00:00:00');

  // DATA FILTERING GLOBALS FOR DATES RANGE
  const dInicio = parseData(dataInicio);
  const dFim = parseData(dataFim);

  const filterMovs = movimentacoes.filter(m => {
    const d = parseData(m.data);
    return d >= dInicio && d <= dFim;
  });

  const filterDespesas = despesas; // Despesas are recurring monthly templates, always active for cost estimating

  // CSV EXCEL EXPORT SIMULATOR ENHANCEMENT
  const exportarParaExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // UTF-8 BOM indicator for Excel Portuguese characters
    let filename = `Relatorio_${tipoRelatorio}_${dataInicio}_a_${dataFim}.csv`;

    if (tipoRelatorio === 'financeiro') {
      csvContent += "Tipo;Data;Descricao;Categoria;Origem;Valor;Anotacoes\n";
      filterMovs.forEach(m => {
        csvContent += `${m.tipo.toUpperCase()};${m.data.split('-').reverse().join('/')};"${m.descricao}";${m.categoria};"${m.origem}";${m.valor};"${m.observacao || ''}"\n`;
      });
    } else if (tipoRelatorio === 'despesas') {
      csvContent += "Descricao;Categoria;Forma de Pagamento;Credor;Valor Mensal;Observacao\n";
      filterDespesas.forEach(d => {
        csvContent += `"${d.descricao}";${d.categoria};"${d.formaPagamento}";"${d.origem}";${d.valor};"${d.observacao || ''}"\n`;
      });
    } else { // Mensal
      csvContent += "Demonstrativo Mensal Geral Sonia Camatti\n";
      csvContent += `Propriedade;"${propriedade.nome}"\n`;
      csvContent += `Responsavel;"${propriedade.responsavel}"\n`;
      csvContent += `Periodo Consultor;${dataInicio.split('-').reverse().join('/')} ate ${dataFim.split('-').reverse().join('/')}\n\n`;
      csvContent += "Resumo Financeiro:\n";
      csvContent += `Total Entradas;${filterMovs.filter(m => m.tipo === 'entrada').reduce((a,m)=>a+m.valor, 0)}\n`;
      csvContent += `Total Saidas;${filterMovs.filter(m => m.tipo === 'saida').reduce((a,m)=>a+m.valor, 0)}\n`;
      csvContent += `Custo Fixo Mensal Estimado;${filterDespesas.reduce((a,d)=>a+d.valor,0)}\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Relatório exportado com sucesso no formato padrão Excel (.csv)!`, 'success');
  };

  return (
    <div id="relatorios-view" className="space-y-6 font-sans">
      
      {/* Header View */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-800 tracking-tight flex items-center">
          <FileText className="h-6.5 w-6.5 mr-1.5 text-emerald-850" />
          Módulo de Relatórios e Auditorias
        </h2>
        <p className="text-xs text-neutral-500 mt-1">Gere visualizações prontas antes de exportar suas faturas e termos compilados.</p>
      </div>

      {/* 1. FILTER BAR WITH DATE RANGE CONTROLS */}
      <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-xs">
        <div className="flex flex-col md:flex-row md:items-end gap-5">
          
          {/* Calendar start */}
          <div className="flex-1">
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase flex items-center">
              <Calendar className="h-3.5 w-3.5 mr-1 text-neutral-450" />
              Data de Início
            </label>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className="block w-full text-xs px-2.5 py-2.5 border border-neutral-200 rounded-lg focus:outline-none"
            />
          </div>

          {/* Calendar end */}
          <div className="flex-1">
            <label className="block text-[11px] font-bold text-neutral-600 mb-1.5 uppercase flex items-center">
              <Calendar className="h-3.5 w-3.5 mr-1 text-neutral-450" />
              Data de Encerramento
            </label>
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className="block w-full text-xs px-2.5 py-2.5 border border-neutral-200 rounded-lg focus:outline-none"
            />
          </div>

          {/* Action triggers */}
          <div className="flex space-x-2.5">
            <button
              id="btn-export-xls"
              onClick={exportarParaExcel}
              className="inline-flex items-center justify-center px-4 py-2.5 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-700 bg-white hover:bg-neutral-50 shadow-xs cursor-pointer"
              title="Baixar Planilhas de Excel"
            >
              <Download className="h-4 w-4 mr-1.5 text-emerald-800" />
              Exportar Excel
            </button>
          </div>

        </div>
      </div>

      {/* 2. TABBED REPORT SELECTORS */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          { id: 'mensal', label: 'Mensal Integral', icon: Building2 },
          { id: 'financeiro', label: 'Movimentações de Caixa', icon: PiggyBank },
          { id: 'despesas', label: 'Despesas Consolidadas', icon: FileText }
        ].map(tabs => {
          const Icon = tabs.icon;
          const isSelected = tipoRelatorio === tabs.id;

          return (
            <button
              key={tabs.id}
              onClick={() => setTipoRelatorio(tabs.id)}
              className={`flex items-center space-x-1.5 px-3.5 py-2 hover:bg-neutral-50 rounded-xl font-bold transition ${
                isSelected 
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-850 shadow-xxs' 
                  : 'text-neutral-500 bg-white border border-neutral-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tabs.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. REPORT AUDITOR PREVIEW PANEL CONTAINER */}
      <div className="bg-white border border-neutral-300 rounded-3xl p-8 shadow-md" id="print-area-relatorio">
        
        {/* Report Company Header */}
        <div className="flex justify-between items-start border-b border-neutral-200 pb-5 mb-6">
          <div>
            <span className="bg-emerald-850 text-white rounded-md text-[9px] font-extrabold px-2 py-0.5 tracking-wider uppercase font-mono">
              Sede Administrativa
            </span>
            <h3 className="text-xl font-black text-neutral-900 uppercase mt-2">{propriedade.nome || 'Gestão Rural'}</h3>
            <p className="text-[10px] text-neutral-500 font-bold mt-0.5">Responsável Direto: {propriedade.responsavel}</p>
            <p className="text-[10px] text-neutral-450 font-medium">Local: {propriedade.cidade} - {propriedade.estado} • Tel: {propriedade.telefone}</p>
          </div>
          <div className="text-right text-xs">
            <p className="text-neutral-400 font-bold font-mono">FILTRO DE PERÍODO</p>
            <p className="font-bold text-neutral-700 mt-1">{dataInicio.split('-').reverse().join('/')} a {dataFim.split('-').reverse().join('/')}</p>
            <p className="text-[10px] text-neutral-450 mt-1 italic">Emitido em 14/06/2026</p>
          </div>
        </div>

        {/* Dynamic Inner Preview Reports Content */}
        <div>
          
          {/* MENSAL INTEGRAL REPORT PREVIEW */}
          {tipoRelatorio === 'mensal' && (
            <div className="space-y-6">
              <h4 className="text-xs font-black uppercase text-neutral-500 tracking-widest border-b pb-2">Balancete Mensal Unificado</h4>
              
              {/* Financial aggregates */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-[10px] text-neutral-450 uppercase font-bold">Entradas Financeiras</span>
                  <strong className="block text-md font-bold text-emerald-800 mt-1">
                    {formataMoeda(filterMovs.filter(m => m.tipo === 'entrada').reduce((a,m)=>a+m.valor,0))}
                  </strong>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-[10px] text-neutral-450 uppercase font-bold">Saídas Financeiras</span>
                  <strong className="block text-md font-bold text-rose-800 mt-1">
                    {formataMoeda(filterMovs.filter(m => m.tipo === 'saida').reduce((a,m)=>a+m.valor,0))}
                  </strong>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-[10px] text-neutral-450 uppercase font-bold">Saldo do Período</span>
                  <strong className="block text-md font-bold text-neutral-800 mt-1">
                    {formataMoeda(
                      filterMovs.filter(m => m.tipo === 'entrada').reduce((a,m)=>a+m.valor,0) - 
                      filterMovs.filter(m => m.tipo === 'saida').reduce((a,m)=>a+m.valor,0)
                    )}
                  </strong>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-[10px] text-neutral-450 uppercase font-bold">Custo Fixo Estimado</span>
                  <strong className="block text-md font-bold text-teal-850 mt-1">
                    {formataMoeda(filterDespesas.reduce((a,d)=>a+d.valor,0))}
                  </strong>
                </div>
              </div>

            </div>
          )}

          {/* FINANCEIRO REPORT PREVIEW Table only */}
          {tipoRelatorio === 'financeiro' && (
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase text-neutral-500 tracking-widest border-b pb-2">Extrato de Fluxo de Caixa</h4>
              <table className="min-w-full divide-y divide-neutral-200 text-left text-[11px] text-neutral-750">
                <thead>
                  <tr className="font-bold uppercase text-neutral-450">
                    <th className="py-2">Tipo</th>
                    <th className="py-2">Data Emissão</th>
                    <th className="py-2">Especificação do Lançamento</th>
                    <th className="py-2">Categoria</th>
                    <th className="py-2">Origem / Favorecido</th>
                    <th className="py-2 text-right">Valor em R$</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-medium">
                  {filterMovs.map((m) => (
                    <tr key={m.id}>
                      <td className={`py-2 px-1 font-bold ${m.tipo === 'entrada' ? 'text-emerald-800' : 'text-rose-700'}`}>{m.tipo.toUpperCase()}</td>
                      <td className="py-2 font-mono text-neutral-500">{m.data.split('-').reverse().join('/')}</td>
                      <td className="py-2 font-bold text-neutral-800">{m.descricao}</td>
                      <td className="py-2 font-mono text-neutral-450">{m.categoria}</td>
                      <td className="py-2 text-neutral-600">{m.origem}</td>
                      <td className={`py-2 text-right font-bold font-mono ${m.tipo === 'entrada' ? 'text-emerald-850' : 'text-neutral-900'}`}>{formataMoeda(m.valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-neutral-150 pt-4 flex justify-between items-center text-xs font-bold font-sans">
                <span>Total de lançamentos filtrados: {filterMovs.length}</span>
                <span className="text-emerald-900">Fluxo Saldo Líquido: {formataMoeda(filterMovs.filter(m => m.tipo === 'entrada').reduce((a,m)=>a+m.valor,0) - filterMovs.filter(m => m.tipo === 'saida').reduce((a,m)=>a+m.valor,0))}</span>
              </div>
            </div>
          )}

          {/* DESPESAS REPORT PREVIEW */}
          {tipoRelatorio === 'despesas' && (
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase text-neutral-500 tracking-widest border-b pb-2">Controle Mensal de Despesas Recorrentes</h4>
              <table className="min-w-full divide-y divide-neutral-200 text-left text-[11px] text-neutral-750 font-sans">
                <thead>
                  <tr className="font-bold uppercase text-neutral-450">
                    <th className="py-2">Descrição da Conta</th>
                    <th className="py-2">Categoria</th>
                    <th className="py-2">Credor / Credenciamento</th>
                    <th className="py-2">Meio Pago. Preferencial</th>
                    <th className="py-2 text-right">Valor bruto estimado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-medium">
                  {filterDespesas.map((d) => (
                    <tr key={d.id}>
                      <td className="py-2 font-bold text-neutral-800">{d.descricao}</td>
                      <td className="py-2 text-neutral-450 font-mono">{d.categoria}</td>
                      <td className="py-2 text-neutral-600">{d.origem}</td>
                      <td className="py-2 text-neutral-500">{d.formaPagamento}</td>
                      <td className="py-2 text-right font-mono font-bold text-neutral-900">{formataMoeda(d.valor)} <span className="text-[10px] text-neutral-400">/mês</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-neutral-150 pt-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center text-xs gap-3">
                <span className="font-bold text-neutral-500">Total de Despesas Cadastradas: {filterDespesas.length}</span>
                <div className="flex flex-wrap gap-4 text-[11px] font-bold">
                  <span className="text-emerald-850">Custo Fixo Estimado Total: {formataMoeda(filterDespesas.reduce((a,m)=>a+m.valor,0))} /mês</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Legal footprint disclaimer */}
        <div className="mt-12 border-t border-neutral-300 pt-5 text-center text-[10px] text-neutral-400 font-medium">
          Relatório emitido pela plataforma de Gestão Rural e agropecuária unificada. 
          Todas as vias possuem validade jurídica digital em conformidade com as planilhas de transição.
        </div>

      </div>

    </div>
  );
};
