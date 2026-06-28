/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MovimentacaoTipo = 'entrada' | 'saida';

export interface Movimentacao {
  id: string;
  tipo: MovimentacaoTipo;
  data: string;
  descricao: string;
  categoria: string;
  origem: string;
  valor: number;
  observacao: string;
  despesaLinkId?: string; // Link reference to a Despesa if applicable
}

export type DespesaStatus = 'Pago' | 'Pendente' | 'Vencido';

export interface Despesa {
  id: string;
  data: string;
  descricao: string;
  categoria: string;
  origem: string;
  valor: number;
  formaPagamento: string;
  status: DespesaStatus;
  observacao: string;
  comprovanteNome?: string; // Prepared receipt name placeholder
  comprovanteFile?: string; // Base64 data placeholder for proof
  funcionarioId?: string; // Link reference to a Funcionario
}

export interface EpiEntrega {
  id: string;
  funcionario: string;
  cargo: string;
  data: string;
  epiNome: string;
  quantidade: number;
  ca: string;
  observacao: string;
  confirmado: boolean;
  dataConfirmacao?: string;
}

export type SubAcaoStatus = string;

export interface SubAcao {
  id: string;
  descricao: string;
  prazo: string;
  status: SubAcaoStatus;
}

export type MetaPeriodo = string;
export type MetaStatus = string;

export interface Meta {
  id: string;
  titulo: string;
  descricao: string;
  dataCriacao: string;
  prazo: string;
  periodo: MetaPeriodo;
  responsavel: string;
  status: MetaStatus;
  acoes: SubAcao[];
  observacao: string;
}

export interface Propriedade {
  nome: string;
  responsavel: string;
  tipo: string;
  cidade: string;
  estado: string;
  telefone: string;
  email: string;
  observacoes: string;
}

export type PerfilAcesso = 'Administrador' | 'Operador';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha?: string; // Optional during runtime transmission
  perfil: PerfilAcesso;
}

export interface Funcionario {
  id: string;
  nome: string;
  telefone: string;
  salario: number;
}
