import { makeId } from './store.js';
import type { Database, Despesa, DespesaStatus, Funcionario, Movimentacao } from './types.js';

export function syncDespesaComCaixa(db: Database, despesa: Despesa, prevStatus?: DespesaStatus) {
  if (despesa.status === 'Pago') {
    const existing = db.movimentacoes.find((mov) => mov.despesaLinkId === despesa.id);
    const payload: Omit<Movimentacao, 'id'> = {
      tipo: 'saida',
      data: despesa.data,
      descricao: despesa.descricao,
      categoria: despesa.categoria,
      origem: despesa.origem,
      valor: despesa.valor,
      observacao: `Sync automatico (Despesa Pago). ${despesa.observacao || ''}`,
      despesaLinkId: despesa.id,
    };

    if (existing) {
      Object.assign(existing, payload);
    } else {
      db.movimentacoes.unshift({ id: makeId('mov-sync'), ...payload });
    }
    return;
  }

  if (prevStatus === 'Pago' || !prevStatus) {
    db.movimentacoes = db.movimentacoes.filter((mov) => mov.despesaLinkId !== despesa.id);
  }
}

export function syncDespesaComFuncionario(db: Database, despesa: Despesa) {
  if (despesa.categoria !== 'Salario' && despesa.categoria !== 'Salário') return;
  if (!despesa.origem || despesa.origem === 'Não especificado' || despesa.origem === 'Nao especificado') return;

  const nome = despesa.origem.trim();
  const existing = db.funcionarios.find((func) => func.nome.toLowerCase() === nome.toLowerCase());

  if (existing) {
    despesa.funcionarioId = existing.id;
    existing.salario = despesa.valor;
    return;
  }

  const funcionario: Funcionario = {
    id: makeId('func'),
    nome,
    telefone: '(Sem telefone)',
    salario: despesa.valor,
  };

  db.funcionarios.push(funcionario);
  despesa.funcionarioId = funcionario.id;
}

export function syncFuncionarioComDespesa(db: Database, funcionario: Funcionario, createIfMissing = true) {
  const linked = db.despesas.find((despesa) => despesa.funcionarioId === funcionario.id);

  if (linked) {
    linked.origem = funcionario.nome;
    linked.valor = funcionario.salario;
    linked.descricao = `Salario: ${funcionario.nome}`;
    return;
  }

  if (!createIfMissing) return;

  const existsByName = db.despesas.some(
    (despesa) =>
      (despesa.categoria === 'Salario' || despesa.categoria === 'Salário') &&
      despesa.origem.toLowerCase() === funcionario.nome.toLowerCase(),
  );

  if (!existsByName) {
    db.despesas.unshift({
      id: makeId('dsp'),
      data: new Date().toISOString().slice(0, 10),
      descricao: `Salario: ${funcionario.nome}`,
      categoria: 'Salario',
      origem: funcionario.nome,
      valor: funcionario.salario,
      formaPagamento: 'Transferencia (TED)',
      status: 'Pendente',
      observacao: 'Gerado automaticamente via Controle de Funcionarios.',
      funcionarioId: funcionario.id,
    });
  }
}
