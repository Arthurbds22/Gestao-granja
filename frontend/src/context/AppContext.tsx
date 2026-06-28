import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import {
  Despesa,
  EpiEntrega,
  Funcionario,
  Meta,
  Movimentacao,
  Propriedade,
  Usuario,
} from '../types';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppState {
  propriedade: Propriedade;
  usuarios: Usuario[];
  funcionarios: Funcionario[];
  movimentacoes: Movimentacao[];
  despesas: Despesa[];
  epis: EpiEntrega[];
  metas: Meta[];
  categorias: string[];
}

interface AppContextType extends AppState {
  activeView: string;
  setActiveView: (view: string) => void;
  currentUser: Usuario | null;
  login: (email: string, senha: string) => Promise<boolean>;
  logout: () => void;
  updatePropriedade: (prop: Propriedade) => void;
  addMovimentacao: (mov: Omit<Movimentacao, 'id'>) => void;
  updateMovimentacao: (id: string, mov: Partial<Movimentacao>) => void;
  deleteMovimentacao: (id: string) => void;
  addDespesa: (desp: Omit<Despesa, 'id'>, lancarNoCaixa?: boolean) => void;
  updateDespesa: (id: string, desp: Partial<Despesa>, lancarNoCaixa?: boolean) => void;
  deleteDespesa: (id: string) => void;
  addEpi: (epi: Omit<EpiEntrega, 'id'>) => void;
  updateEpi: (id: string, epi: Partial<EpiEntrega>) => void;
  deleteEpi: (id: string) => void;
  addMeta: (meta: Omit<Meta, 'id'>) => void;
  updateMeta: (id: string, meta: Partial<Meta>) => void;
  deleteMeta: (id: string) => void;
  addUsuario: (user: Omit<Usuario, 'id'> & { senha?: string }) => void;
  updateUsuario: (id: string, user: Partial<Usuario> & { senha?: string }) => void;
  deleteUsuario: (id: string) => void;
  addFuncionario: (func: Omit<Funcionario, 'id'>) => void;
  updateFuncionario: (id: string, func: Partial<Funcionario>) => void;
  deleteFuncionario: (id: string) => void;
  addCategoria: (nome: string) => void;
  deleteCategoria: (nome: string) => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  zerarFinanceiro: () => void;
}

const emptyState: AppState = {
  propriedade: {
    nome: '',
    responsavel: '',
    tipo: '',
    cidade: '',
    estado: '',
    telefone: '',
    email: '',
    observacoes: '',
  },
  usuarios: [],
  funcionarios: [],
  movimentacoes: [],
  despesas: [],
  epis: [],
  metas: [],
  categorias: [],
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [currentUser, setCurrentUser] = useState<Usuario | null>(null);
  const [state, setState] = useState<AppState>(emptyState);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const refreshState = async () => {
    const data = await api.get<AppState>('/state');
    setState(data);
  };

  useEffect(() => {
    const savedUser = sessionStorage.getItem('gr_current_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));

    refreshState()
      .catch(() => showToast('Nao foi possivel conectar ao backend.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const runAction = async (action: () => Promise<void>, success?: string) => {
    try {
      await action();
      if (success) showToast(success, 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro inesperado.';
      showToast(message, 'error');
    }
  };

  const login = async (email: string, senha: string): Promise<boolean> => {
    try {
      const user = await api.post<Usuario>('/auth/login', { email, senha });
      setCurrentUser(user);
      sessionStorage.setItem('gr_current_user', JSON.stringify(user));
      showToast(`Bem-vindo, ${user.nome}! Perfil: ${user.perfil}`, 'success');
      return true;
    } catch {
      showToast('Credenciais invalidas. Verifique o e-mail e a senha.', 'error');
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('gr_current_user');
    setActiveView('dashboard');
    showToast('Sessao encerrada com sucesso.', 'info');
  };

  const updatePropriedade = (prop: Propriedade) => {
    runAction(async () => {
      const propriedade = await api.put<Propriedade>('/propriedade', prop);
      setState((prev) => ({ ...prev, propriedade }));
    }, 'Dados da propriedade atualizados com sucesso!');
  };

  const addMovimentacao = (mov: Omit<Movimentacao, 'id'>) => {
    runAction(async () => {
      const created = await api.post<Movimentacao>('/movimentacoes', mov);
      setState((prev) => ({ ...prev, movimentacoes: [created, ...prev.movimentacoes] }));
    }, 'Movimentacao de caixa registrada!');
  };

  const updateMovimentacao = (id: string, mov: Partial<Movimentacao>) => {
    runAction(async () => {
      const updated = await api.patch<Movimentacao>(`/movimentacoes/${id}`, mov);
      setState((prev) => ({
        ...prev,
        movimentacoes: prev.movimentacoes.map((item) => (item.id === id ? updated : item)),
      }));
    }, 'Movimentacao atualizada com sucesso!');
  };

  const deleteMovimentacao = (id: string) => {
    runAction(async () => {
      await api.delete(`/movimentacoes/${id}`);
      setState((prev) => ({
        ...prev,
        movimentacoes: prev.movimentacoes.filter((item) => item.id !== id),
      }));
    }, 'Movimentacao excluida do caixa.');
  };

  const addDespesa = (desp: Omit<Despesa, 'id'>, lancarNoCaixa = true) => {
    runAction(async () => {
      await api.post<Despesa>('/despesas', { ...desp, syncCaixa: lancarNoCaixa });
      await refreshState();
    }, 'Despesa cadastrada!');
  };

  const updateDespesa = (id: string, desp: Partial<Despesa>, lancarNoCaixa = true) => {
    runAction(async () => {
      await api.patch<Despesa>(`/despesas/${id}`, { ...desp, syncCaixa: lancarNoCaixa });
      await refreshState();
    }, 'Despesa atualizada com sucesso!');
  };

  const deleteDespesa = (id: string) => {
    runAction(async () => {
      await api.delete(`/despesas/${id}`);
      await refreshState();
    }, 'Despesa excluida.');
  };

  const addEpi = (epi: Omit<EpiEntrega, 'id'>) => {
    runAction(async () => {
      const created = await api.post<EpiEntrega>('/epis', epi);
      setState((prev) => ({ ...prev, epis: [created, ...prev.epis] }));
    }, 'Entrega de EPI registrada com sucesso!');
  };

  const updateEpi = (id: string, epi: Partial<EpiEntrega>) => {
    runAction(async () => {
      const updated = await api.patch<EpiEntrega>(`/epis/${id}`, epi);
      setState((prev) => ({ ...prev, epis: prev.epis.map((item) => (item.id === id ? updated : item)) }));
    }, 'Registro de EPI atualizado!');
  };

  const deleteEpi = (id: string) => {
    runAction(async () => {
      await api.delete(`/epis/${id}`);
      setState((prev) => ({ ...prev, epis: prev.epis.filter((item) => item.id !== id) }));
    }, 'Registro de EPI excluido.');
  };

  const addMeta = (meta: Omit<Meta, 'id'>) => {
    runAction(async () => {
      const created = await api.post<Meta>('/metas', meta);
      setState((prev) => ({ ...prev, metas: [created, ...prev.metas] }));
    }, 'Nova meta cadastrada!');
  };

  const updateMeta = (id: string, meta: Partial<Meta>) => {
    runAction(async () => {
      const updated = await api.patch<Meta>(`/metas/${id}`, meta);
      setState((prev) => ({ ...prev, metas: prev.metas.map((item) => (item.id === id ? updated : item)) }));
    }, 'Meta atualizada com sucesso!');
  };

  const deleteMeta = (id: string) => {
    runAction(async () => {
      await api.delete(`/metas/${id}`);
      setState((prev) => ({ ...prev, metas: prev.metas.filter((item) => item.id !== id) }));
    }, 'Meta excluida do sistema.');
  };

  const addUsuario = (user: Omit<Usuario, 'id'> & { senha?: string }) => {
    runAction(async () => {
      const created = await api.post<Usuario>('/usuarios', user);
      setState((prev) => ({ ...prev, usuarios: [...prev.usuarios, created] }));
    }, `Usuario ${user.nome} cadastrado!`);
  };

  const updateUsuario = (id: string, user: Partial<Usuario> & { senha?: string }) => {
    runAction(async () => {
      const updated = await api.patch<Usuario>(`/usuarios/${id}`, user);
      setState((prev) => ({
        ...prev,
        usuarios: prev.usuarios.map((item) => (item.id === id ? updated : item)),
      }));
    }, 'Usuario atualizado com sucesso!');
  };

  const deleteUsuario = (id: string) => {
    if (currentUser && currentUser.id === id) {
      showToast('Voce nao pode se auto-excluir.', 'error');
      return;
    }

    runAction(async () => {
      await api.delete(`/usuarios/${id}`);
      setState((prev) => ({ ...prev, usuarios: prev.usuarios.filter((item) => item.id !== id) }));
    }, 'Usuario removido do sistema.');
  };

  const addFuncionario = (func: Omit<Funcionario, 'id'>) => {
    runAction(async () => {
      await api.post<Funcionario>('/funcionarios', func);
      await refreshState();
    }, `Funcionario ${func.nome} cadastrado com sucesso!`);
  };

  const updateFuncionario = (id: string, func: Partial<Funcionario>) => {
    runAction(async () => {
      await api.patch<Funcionario>(`/funcionarios/${id}`, func);
      await refreshState();
    }, 'Cadastro do funcionario atualizado!');
  };

  const deleteFuncionario = (id: string) => {
    runAction(async () => {
      await api.delete(`/funcionarios/${id}`);
      await refreshState();
    }, 'Funcionario e sua despesa de salario associada foram removidos.');
  };

  const addCategoria = (nome: string) => {
    const trimmed = nome.trim();
    if (!trimmed) {
      showToast('O nome da categoria nao pode ser vazio.', 'error');
      return;
    }

    runAction(async () => {
      const categorias = await api.post<string[]>('/categorias', { nome: trimmed });
      setState((prev) => ({ ...prev, categorias }));
    }, `Categoria "${trimmed}" adicionada com sucesso!`);
  };

  const deleteCategoria = (nome: string) => {
    runAction(async () => {
      const categorias = await api.delete<string[]>(`/categorias/${encodeURIComponent(nome)}`);
      setState((prev) => ({ ...prev, categorias }));
    }, `Categoria "${nome}" removida com sucesso!`);
  };

  const zerarFinanceiro = () => {
    runAction(async () => {
      await api.post('/financeiro/zerar');
      setState((prev) => ({ ...prev, movimentacoes: [], despesas: [] }));
    }, 'Pronto! Todas as informacoes financeiras foram zeradas.');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 text-sm font-bold text-neutral-500">
        Carregando Gestao Rural...
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        ...state,
        activeView,
        setActiveView,
        currentUser,
        login,
        logout,
        updatePropriedade,
        addMovimentacao,
        updateMovimentacao,
        deleteMovimentacao,
        addDespesa,
        updateDespesa,
        deleteDespesa,
        addEpi,
        updateEpi,
        deleteEpi,
        addMeta,
        updateMeta,
        deleteMeta,
        addUsuario,
        updateUsuario,
        deleteUsuario,
        addFuncionario,
        updateFuncionario,
        deleteFuncionario,
        addCategoria,
        deleteCategoria,
        toasts,
        showToast,
        removeToast,
        zerarFinanceiro,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser usado como filho de um AppProvider');
  }
  return context;
};
