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
  despesaLinkId?: string;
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
  comprovanteNome?: string;
  comprovanteFile?: string;
  funcionarioId?: string;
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

export type SubAcaoStatus = 'Não iniciada' | 'Em andamento' | 'Concluída';

export interface SubAcao {
  id: string;
  descricao: string;
  prazo: string;
  status: SubAcaoStatus;
}

export type MetaPeriodo = '1º Semestre' | '2º Semestre' | 'Anual';
export type MetaStatus = 'Não iniciada' | 'Em andamento' | 'Concluída' | 'Atrasada';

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
  senha?: string;
  perfil: PerfilAcesso;
}

export interface Funcionario {
  id: string;
  nome: string;
  telefone: string;
  salario: number;
}

export interface Database {
  propriedade: Propriedade;
  usuarios: Usuario[];
  funcionarios: Funcionario[];
  movimentacoes: Movimentacao[];
  despesas: Despesa[];
  epis: EpiEntrega[];
  metas: Meta[];
  categorias: string[];
}
