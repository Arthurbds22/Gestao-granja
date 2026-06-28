/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  PiggyBank, 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  ShieldCheck, 
  Award, 
  AlertTriangle, 
  Activity,
  ArrowUpRight,
  TrendingDown as TrendOut,
  Clock,
  CheckCircle2,
  AlertOctagon,
  CalendarDays
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    movimentacoes, 
    despesas, 
    epis, 
    metas, 
    propriedade
  } = useApp();

  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [graficoMes, setGraficoMes] = useState<string>('06'); // Default to June ('06')
  const [graficoAno, setGraficoAno] = useState<string>('2026'); // Default to '2026'

  // Constants
  const HOJE = '2026-06-14';
  const MES_ATUAL = '2026-06';

  // 1. FINANCIAL VALUES CALCULATION
  const saldoCaixa = movimentacoes.reduce((acc, m) => {
    return m.tipo === 'entrada' ? acc + m.valor : acc - m.valor;
  }, 0);

  const entradasMes = movimentacoes
    .filter(m => m.tipo === 'entrada' && m.data.startsWith(MES_ATUAL))
    .reduce((acc, m) => acc + m.valor, 0);

  const saidasMes = movimentacoes
    .filter(m => m.tipo === 'saida' && m.data.startsWith(MES_ATUAL))
    .reduce((acc, m) => acc + m.valor, 0);

  const totalDespesasCadastradas = despesas.reduce((acc, d) => acc + d.valor, 0);
  const despesasPendentesStatus = despesas.filter(d => d.status === 'Pendente');
  const despesasVencidasStatus = despesas.filter(d => d.status === 'Vencido');

  const somaPendentes = despesasPendentesStatus.reduce((acc, d) => acc + d.valor, 0);
  const somaVencidas = despesasVencidasStatus.reduce((acc, d) => acc + d.valor, 0);

  // 2. EPI METRICS
  const episEntreguesNoMes = epis
    .filter(e => e.data.startsWith(MES_ATUAL))
    .reduce((acc, e) => acc + e.quantidade, 0);

  // 3. GOAL METRICS
  const totalMetas = metas.length;
  const metasConcluidas = metas.filter(m => m.status === 'Concluída').length;
  const metasEmAndamento = metas.filter(m => m.status === 'Em andamento').length;
  const metasNaoIniciadas = metas.filter(m => m.status === 'Não iniciada').length;
  const metasAtrasadas = metas.filter(m => m.status === 'Atrasada' || (m.status !== 'Concluída' && m.prazo < HOJE)).length;

  // Formatting currency helper
  const formataMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  };

  // 4. CHART DATA 1: DESPESAS POR CATEGORIA
  const despesasCategorias = despesas.reduce((acc, d) => {
    acc[d.categoria] = (acc[d.categoria] || 0) + d.valor;
    return acc;
  }, {} as Record<string, number>);

  const categoriasColors: Record<string, string> = {
    'Insumos': '#065f46',      // emerald-800
    'Salário': '#0f766e',      // teal-700
    'Seguro aviário': '#b45309', // amber-700
    'Manutenção': '#b91c1c',    // red-700
    'Venda': '#15803d',         // green-700
    'Receita': '#0369a1',       // sky-700
    'Outros': '#4b5563'         // gray-600
  };

  const chartCategoryData = (Object.entries(despesasCategorias) as [string, number][]).map(([name, val]) => ({
    name,
    value: val,
    color: categoriasColors[name] || '#6b7280'
  })).sort((a,b) => b.value - a.value);

  const totalCategoryDespesasVal = chartCategoryData.reduce((acc, item) => acc + item.value, 0);

  // 5. CHART DATA 2: ENTRADAS X SAÍDAS MENSAIS (Based on selected Month / Year)
  const getMesesGrafico = () => {
    if (graficoMes === 'todos') {
      // Return all 12 months for that year
      return Array.from({ length: 12 }, (_, i) => {
        const numMes = String(i + 1).padStart(2, '0');
        return `${graficoAno}-${numMes}`;
      });
    } else {
      // Return previous month and selected month for comparison
      const mesInt = parseInt(graficoMes, 10);
      let prevMes = '';
      if (mesInt === 1) {
        prevMes = `${parseInt(graficoAno, 10) - 1}-12`;
      } else {
        prevMes = `${graficoAno}-${String(mesInt - 1).padStart(2, '0')}`;
      }
      const selMes = `${graficoAno}-${graficoMes}`;
      return [prevMes, selMes];
    }
  };

  const mesesGrafico = getMesesGrafico();

  const dataGraficoMensal = mesesGrafico.map(mes => {
    const [ano, mesNum] = mes.split('-');
    const entradas = movimentacoes
      .filter(m => m.tipo === 'entrada' && m.data.startsWith(mes))
      .reduce((acc, m) => acc + m.valor, 0);
    const saidas = movimentacoes
      .filter(m => m.tipo === 'saida' && m.data.startsWith(mes))
      .reduce((acc, m) => acc + m.valor, 0);

    const nomesMeses = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];
    const nomeMes = nomesMeses[parseInt(mesNum, 10) - 1];

    return {
      mesLabel: `${nomeMes}/${ano.slice(2)}`,
      entradas,
      saidas
    };
  });

  const maxFinanceValor = Math.max(
    ...dataGraficoMensal.flatMap(d => [d.entradas, d.saidas]),
    1000 // safe fallback
  );

  // 6. HEALTH ALERTS AND TRIGGERS
  const alertasTecnicos = [];
  if (somaVencidas > 0) {
    alertasTecnicos.push({
      id: 'al-1',
      title: 'Atenção ao Caixa: Despesas Vencidas',
      desc: `Existem ${despesasVencidasStatus.length} contrapartes financeiras em atraso somando ${formataMoeda(somaVencidas)}.`,
      type: 'vencida',
      level: 'danger',
      actionView: 'despesas'
    });
  }
  if (somaPendentes > 0) {
    alertasTecnicos.push({
      id: 'al-2',
      title: 'Controle de Custos: Despesas Pendentes',
      desc: `${despesasPendentesStatus.length} lançamentos de despesas estão agendadas e pendentes (${formataMoeda(somaPendentes)}).`,
      type: 'pendente',
      level: 'warning',
      actionView: 'despesas'
    });
  }
  const episNaoConfirmados = epis.filter(e => !e.confirmado);
  if (episNaoConfirmados.length > 0) {
    alertasTecnicos.push({
      id: 'al-3',
      title: 'Termos de EPI sem Assinatura',
      desc: `Identificados ${episNaoConfirmados.length} registros de EPIs entregues aguardando assinatura do funcionário.`,
      type: 'epi',
      level: 'info',
      actionView: 'epis'
    });
  }
  const metasAproximando = metas.filter(m => m.status !== 'Concluída' && m.status !== 'Atrasada' && m.prazo >= HOJE);
  if (metasAproximando.length > 0) {
    alertasTecnicos.push({
      id: 'al-4',
      title: 'Planejamento de Metas Ativas',
      desc: `Propriedade possui ${metasAproximando.length} metas em execução planejadas para este semestre.`,
      type: 'meta',
      level: 'success',
      actionView: 'metas'
    });
  }

  return (
    <div id="dashboard-view" className="space-y-8 font-sans">
      
      {/* Overview Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-emerald-850 to-emerald-950 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
        {/* Subtle decorative background shape */}
        <div className="absolute -right-16 -bottom-16 w-52 h-52 rounded-full bg-emerald-800 opacity-20" />
        <div className="absolute right-32 -top-12 w-32 h-32 rounded-full bg-amber-400 opacity-10" />

        <div className="z-10">
          <span className="bg-amber-400/20 text-amber-200 border border-amber-400/30 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Painel Geral Rural
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-2.5">
            Olá, {propriedade.responsavel || 'Produtor rural'}
          </h2>
          <p className="text-emerald-100 text-sm mt-1 max-w-xl">
            Bem-vindo ao sistema de controle integrado da <strong className="text-white">{propriedade.nome}</strong>. 
            Suas planilhas estão prontas e consolidadas para uso.
          </p>
        </div>
        
        <div className="mt-4 md:mt-0 z-10 bg-white/10 backdrop-blur-md border border-white/15 px-4.5 py-3 rounded-xl flex items-center space-x-3.5 shadow-sm">
          <CalendarDays className="h-5.5 w-5.5 text-amber-300" />
          <div className="text-left">
            <p className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider leading-none">Data do Sistema</p>
            <p className="text-sm font-bold mt-1 text-white">14 de Junho, 2026</p>
          </div>
        </div>
      </div>

      {/* 1. FINANCIAL FLOW & LOGISTICS KPI CARDS */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Saldo Caixa */}
        <div className="bg-white border border-neutral-200/85 p-6 rounded-2xl shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Saldo do Caixa</span>
            <div className={`p-2.5 rounded-xl ${saldoCaixa >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4.5">
            <h3 className={`text-2xl font-black tracking-tight ${saldoCaixa >= 0 ? 'text-emerald-900' : 'text-rose-900'}`}>
              {formataMoeda(saldoCaixa)}
            </h3>
            <p className="text-xs text-neutral-400 mt-1 flex items-center">
              Acumulado total histórico
            </p>
          </div>
        </div>

        {/* Card 2: Entradas do Mês */}
        <div className="bg-white border border-neutral-200/85 p-6 rounded-2xl shadow-xs hover:shadow-md transition duration-250 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Entradas do Mês</span>
            <div className="p-2.5 bg-green-50 text-green-800 rounded-xl">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4.5">
            <h3 className="text-2xl font-black text-neutral-900 tracking-tight">
              {formataMoeda(entradasMes)}
            </h3>
            <p className="text-xs text-emerald-600 font-medium mt-1.5 flex items-center">
              <ArrowUpRight className="h-3 w-3 mr-0.5" />
              Período de {MES_ATUAL.split('-')[0]}
            </p>
          </div>
        </div>

        {/* Card 3: Saídas do Mês */}
        <div className="bg-white border border-neutral-200/85 p-6 rounded-2xl shadow-xs hover:shadow-md transition duration-250 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Saídas do Mês</span>
            <div className="p-2.5 bg-rose-50 text-rose-800 rounded-xl">
              <TrendOut className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4.5">
            <h3 className="text-2xl font-black text-rose-900 tracking-tight">
              {formataMoeda(saidasMes)}
            </h3>
            <p className="text-xs text-rose-600 font-medium mt-1.5 flex items-center">
              Obrigatórias ou Insumos
            </p>
          </div>
        </div>

        {/* Card 4: Saúde das Despesas */}
        <div className="bg-white border border-neutral-200/85 p-6 rounded-2xl shadow-xs hover:shadow-md transition duration-250 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Custo Fixo Estimado</span>
            <div className="p-2.5 bg-teal-50 text-teal-800 rounded-xl">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4.5">
            <h3 className="text-xl font-black text-neutral-900 tracking-tight">
              {formataMoeda(totalDespesasCadastradas)}<span className="text-xs text-neutral-400 font-bold ml-1">/mês</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-1 flex items-center">
              Total de {despesas.length} despesas mensais
            </p>
          </div>
        </div>

      </section>



      {/* 3. CHARTS GRID (PURE RESPONSIVE SVG COHORT) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        
        {/* Chart Card 1: Entradas x Saídas por Mês */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h4 className="text-md font-bold text-neutral-800">Demonstrativo de Entradas x Saídas</h4>
              
              {/* Selectors for Month and Year */}
              <div className="flex items-center space-x-2">
                <select
                  value={graficoMes}
                  onChange={(e) => setGraficoMes(e.target.value)}
                  className="text-xs py-1 px-2 border border-neutral-200/20 rounded-lg bg-neutral-50 hover:bg-neutral-100 focus:outline-none focus:ring-1 focus:ring-emerald-800 font-bold text-neutral-600 transition"
                  title="Filtrar por mês"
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

                <select
                  value={graficoAno}
                  onChange={(e) => setGraficoAno(e.target.value)}
                  className="text-xs py-1 px-2 border border-neutral-200/20 rounded-lg bg-neutral-50 hover:bg-neutral-100 focus:outline-none focus:ring-1 focus:ring-emerald-800 font-bold text-neutral-600 transition"
                  title="Filtrar por ano"
                >
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-1.5">Consolidado mensal comparativo do fluxo liquefeito.</p>
          </div>

          <div className="overflow-x-auto w-full">
            <div className={`my-8 h-48 flex items-end justify-center ${graficoMes === 'todos' ? 'space-x-3.5 min-w-[500px]' : 'space-x-12'} px-6`}>
              {dataGraficoMensal.map((data, idx) => {
                // Altura proporcional
                const hEntrada = `${(data.entradas / maxFinanceValor) * 105}%`;
                const hSaida = `${(data.saidas / maxFinanceValor) * 105}%`;

                // Calculate heights within 100% boundary limit
                const realHEntrada = parseFloat(hEntrada) > 100 ? '100%' : `${parseFloat(hEntrada)}%`;
                const realHSaida = parseFloat(hSaida) > 100 ? '100%' : `${parseFloat(hSaida)}%`;

                return (
                  <div key={idx} className="flex flex-col items-center h-full justify-end flex-grow max-w-[120px] min-w-[32px] group">
                    <div className="flex items-end justify-center space-x-1.5 w-full h-[80%]">
                      {/* Entrada Bar */}
                      <div className="relative flex flex-col items-center justify-end h-full w-4">
                        <div className="opacity-0 group-hover:opacity-100 absolute -top-10 bg-emerald-900 text-white rounded-md text-[10px] px-1.5 py-1 whitespace-nowrap shadow-md transition-opacity z-20 font-bold">
                          {formataMoeda(data.entradas)}
                        </div>
                        <div 
                          style={{ height: realHEntrada }} 
                          className="bg-emerald-800 rounded-t-md w-full transition-all duration-500"
                        />
                      </div>
                      {/* Saida Bar */}
                      <div className="relative flex flex-col items-center justify-end h-full w-4">
                        <div className="opacity-0 group-hover:opacity-100 absolute -top-10 bg-rose-900 text-white rounded-md text-[10px] px-1.5 py-1 whitespace-nowrap shadow-md transition-opacity z-20 font-bold">
                          {formataMoeda(data.saidas)}
                        </div>
                        <div 
                          style={{ height: realHSaida }} 
                          className="bg-rose-700 rounded-t-md w-full transition-all duration-500"
                        />
                      </div>
                    </div>
                    <span className="text-[10px] sm:text-xs font-semibold text-neutral-700 mt-3">{data.mesLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legends */}
          <div className="flex items-center justify-center space-x-6 border-t border-neutral-100 pt-4 text-xs">
            <div className="flex items-center space-x-2">
              <span className="inline-block h-3.5 w-3.5 rounded-sm bg-emerald-800" />
              <span className="text-neutral-600 font-medium">Entradas</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="inline-block h-3.5 w-3.5 rounded-sm bg-rose-700" />
              <span className="text-neutral-600 font-medium">Saídas</span>
            </div>
          </div>
        </div>

        {/* Chart Card 2: Despesas por Categoria (Beautiful Stacked and Listed Bar Chart) */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-md font-bold text-neutral-800">Despesas por Categorias (Total)</h4>
            <p className="text-xs text-neutral-500 mt-1">Comparação percentual do total de {formataMoeda(totalCategoryDespesasVal)} registrado.</p>
          </div>

          <div className="my-6 space-y-3">
            {chartCategoryData.map((item, index) => {
              const porcentagem = totalCategoryDespesasVal > 0 
                ? (item.value / totalCategoryDespesasVal) * 100 
                : 0;

              return (
                <div 
                  key={index} 
                  className="space-y-1.5"
                  onMouseEnter={() => setHoveredCategory(item.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-neutral-700 flex items-center">
                      <span 
                        className="h-2.5 w-2.5 rounded-full mr-2" 
                        style={{ backgroundColor: item.color }} 
                      />
                      {item.name}
                    </span>
                    <span className="text-neutral-500 font-mono">
                      {formataMoeda(item.value)} ({Math.round(porcentagem)}%)
                    </span>
                  </div>
                  {/* Progress bar line */}
                  <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${porcentagem}%`, 
                        backgroundColor: item.color,
                        opacity: hoveredCategory && hoveredCategory !== item.name ? 0.4 : 1
                      }}
                    />
                  </div>
                </div>
              );
            })}

            {chartCategoryData.length === 0 && (
              <div className="text-center py-10 text-neutral-400 text-sm">
                Nenhuma despesa para exibir no gráfico.
              </div>
            )}
          </div>

          <div className="border-t border-neutral-100 pt-3 flex justify-between items-center text-xs text-neutral-400">
            <span>Selecione a categoria para focar</span>
            <span className="font-bold underline text-emerald-800 cursor-pointer">Ver despesas</span>
          </div>
        </div>

      </section>



    </div>
  );
};
