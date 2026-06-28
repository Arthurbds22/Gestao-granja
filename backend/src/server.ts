import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { makeId, readDb, updateDb } from './store.js';
import {
  syncDespesaComCaixa,
  syncDespesaComFuncionario,
  syncFuncionarioComDespesa,
} from './services.js';
import type { Database, Despesa, Funcionario } from './types.js';

const app = express();
const port = Number(process.env.PORT || 4000);
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

app.use(cors({ origin: frontendUrl, credentials: true }));
app.use(express.json({ limit: '10mb' }));

type CollectionName = {
  [K in keyof Database]: Database[K] extends Array<unknown> ? K : never;
}[keyof Database];

const prefixes: Record<CollectionName, string> = {
  usuarios: 'usr',
  funcionarios: 'func',
  movimentacoes: 'mov',
  despesas: 'dsp',
  epis: 'epi',
  metas: 'met',
  categorias: 'cat',
};

function collectionRoutes(name: Exclude<CollectionName, 'categorias'>) {
  app.get(`/api/${name}`, async (_req, res) => {
    const db = await readDb();
    res.json(db[name]);
  });

  app.post(`/api/${name}`, async (req, res) => {
    let created: unknown;
    await updateDb((db) => {
      const { syncCaixa, ...body } = req.body;
      created = { ...body, id: body.id || makeId(prefixes[name]) };
      (db[name] as unknown[]).unshift(created);

      if (name === 'despesas') {
        const despesa = created as Despesa;
        syncDespesaComFuncionario(db, despesa);
        if (syncCaixa) syncDespesaComCaixa(db, despesa);
      }

      if (name === 'funcionarios') {
        syncFuncionarioComDespesa(db, created as Funcionario);
      }
    });
    res.status(201).json(created);
  });

  app.patch(`/api/${name}/:id`, async (req, res) => {
    let updated: unknown;
    await updateDb((db) => {
      const { syncCaixa, ...body } = req.body;
      const list = db[name] as unknown as Array<Record<string, unknown>>;
      const index = list.findIndex((item) => item.id === req.params.id);
      if (index < 0) return;

      const before = list[index];
      updated = { ...before, ...body };
      list[index] = updated as Record<string, unknown>;

      if (name === 'despesas') {
        const despesa = updated as Despesa;
        syncDespesaComFuncionario(db, despesa);
        if (syncCaixa) syncDespesaComCaixa(db, despesa, before.status as Despesa['status']);
      }

      if (name === 'funcionarios') {
        syncFuncionarioComDespesa(db, updated as Funcionario, false);
      }
    });

    if (!updated) return res.status(404).json({ message: 'Registro nao encontrado.' });
    res.json(updated);
  });

  app.delete(`/api/${name}/:id`, async (req, res) => {
    await updateDb((db) => {
      const list = db[name] as unknown as Array<Record<string, unknown>>;
      const filtered = list.filter((item) => item.id !== req.params.id);
      list.splice(0, list.length, ...filtered);

      if (name === 'despesas') {
        db.movimentacoes = db.movimentacoes.filter((mov) => mov.despesaLinkId !== req.params.id);
      }

      if (name === 'funcionarios') {
        db.despesas = db.despesas.filter((despesa) => despesa.funcionarioId !== req.params.id);
      }
    });
    res.json({ ok: true });
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'gestao-rural-backend' });
});

app.get('/api/state', async (_req, res) => {
  res.json(await readDb());
});

app.post('/api/auth/login', async (req, res) => {
  const { email, senha } = req.body;
  const db = await readDb();
  const user = db.usuarios.find(
    (candidate) =>
      candidate.email.toLowerCase() === String(email || '').toLowerCase() &&
      candidate.senha === senha,
  );

  if (!user) return res.status(401).json({ message: 'Credenciais invalidas.' });
  res.json(user);
});

app.put('/api/propriedade', async (req, res) => {
  await updateDb((db) => {
    db.propriedade = req.body;
  });
  res.json(req.body);
});

app.post('/api/categorias', async (req, res) => {
  const nome = String(req.body.nome || '').trim();
  if (!nome) return res.status(400).json({ message: 'Nome da categoria e obrigatorio.' });

  await updateDb((db) => {
    const exists = db.categorias.some((cat) => cat.toLowerCase() === nome.toLowerCase());
    if (!exists) db.categorias.push(nome);
  });

  const db = await readDb();
  res.status(201).json(db.categorias);
});

app.delete('/api/categorias/:nome', async (req, res) => {
  const nome = decodeURIComponent(req.params.nome);
  await updateDb((db) => {
    const usedInMov = db.movimentacoes.some((mov) => mov.categoria.toLowerCase() === nome.toLowerCase());
    const usedInDesp = db.despesas.some((despesa) => despesa.categoria.toLowerCase() === nome.toLowerCase());
    if (!usedInMov && !usedInDesp) {
      db.categorias = db.categorias.filter((cat) => cat.toLowerCase() !== nome.toLowerCase());
    }
  });

  const db = await readDb();
  res.json(db.categorias);
});

collectionRoutes('usuarios');
collectionRoutes('funcionarios');
collectionRoutes('movimentacoes');
collectionRoutes('despesas');
collectionRoutes('epis');
collectionRoutes('metas');

app.post('/api/financeiro/zerar', async (_req, res) => {
  await updateDb((db) => {
    db.movimentacoes = [];
    db.despesas = [];
  });
  res.json({ ok: true });
});

app.listen(port, () => {
  console.log(`API Gestao Rural rodando em http://localhost:${port}/api`);
});
