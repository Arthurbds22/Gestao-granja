# GestÃƒÆ’Ã‚Â£o Rural Refatorado

Esta pasta separa o projeto em **frontend**, **backend** e **banco de dados** para facilitar deploy, manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e futuras alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de identidade visual.

## Estrutura

```txt
refact/
  frontend/   React + TypeScript + Vite
  backend/    API Express + TypeScript
  database/   dados iniciais, arquivo JSON persistente e schema SQL sugerido
```

## Como rodar localmente

Instale as dependÃƒÆ’Ã‚Âªncias:

```bash
cd refact
npm run install:all
```

Em um terminal, suba o backend:

```bash
npm run dev:backend
```

Em outro terminal, suba o frontend:

```bash
npm run dev:frontend
```

URLs padrÃƒÆ’Ã‚Â£o:

- Frontend: `http://localhost:3000`
- Backend/API: `http://localhost:4000/api`
- Health check: `http://localhost:4000/api/health`

## VariÃƒÆ’Ã‚Â¡veis de ambiente

Copie os exemplos:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Backend:

```env
PORT=4000
FRONTEND_URL=http://localhost:3000
DATABASE_FILE=../database/data.json
```

Frontend:

```env
VITE_API_URL=http://localhost:4000/api
```

## Banco de dados

Hoje a API salva em:

```txt
database/data.json
```

Isso ÃƒÆ’Ã‚Â© simples para subir um MVP. Quando quiser evoluir para PostgreSQL/MySQL, use o modelo:

```txt
database/schema.sql
```

## Onde trocar a logo depois

O projeto jÃƒÆ’Ã‚Â¡ tem um ponto ÃƒÆ’Ã‚Âºnico para marca:

```txt
frontend/src/components/BrandMark.tsx
frontend/src/config.ts
```

Quando tiver a logo:

1. Coloque o arquivo em `frontend/public/logo.png`.
2. Altere em `frontend/src/config.ts`:

```ts
export const BRAND_LOGO_URL = '/logo.png';
```

Se `BRAND_LOGO_URL` ficar vazio, o sistema usa o ÃƒÆ’Ã‚Â­cone de folha atual.

## O que foi separado

- O frontend nÃƒÆ’Ã‚Â£o salva mais os dados no `localStorage`.
- O backend centraliza autenticaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o simples, CRUDs e regras de sincronizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- O banco atual fica em JSON, separado em `database/`.
- O README deixa claro como trocar API, banco e logo futuramente.

## Login de teste

- Administrador: `admin@rural.com` / `admin`
- Operador: `operador@rural.com` / `123`

## ObservaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o para produÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o

Antes de usar em produÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o real, troque a senha em texto puro por hash com `bcrypt`, adicione JWT/sessÃƒÆ’Ã‚Â£o segura e migre `database/data.json` para um banco relacional.
## Rodar com Docker na VPS

O projeto ja possui containers para frontend, backend e MongoDB.

```bash
docker compose up -d --build
```

Depois acesse:

```txt
http://SEU-IP-DA-VPS:8081
```

Servicos:

- `frontend`: Nginx servindo o React na porta externa `8081` e interna `80`.
- `backend`: API Express na porta interna/externa `4000`.
- `mongo`: banco MongoDB privado na rede Docker, com volume persistente `mongo-data`.

O Mongo nao fica exposto publicamente. O backend acessa pelo endereco interno:

```txt
mongodb://gestao:gestao123@mongo:27017/gestao_granja?authSource=admin
```

Para parar:

```bash
docker compose down
```

Para apagar tudo, inclusive dados do banco:

```bash
docker compose down -v
```

Use `down -v` com cuidado, porque remove o volume `mongo-data`.
### Exemplo Nginx com subdominio

Se a VPS ja usa `8080` para outra aplicacao, esta app fica em `8081`:

```nginx
server {
    listen 80;
    server_name novo-dominio-ou-subdominio.com;

    location / {
        proxy_pass http://localhost:8081;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Depois valide e recarregue:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Para HTTPS:

```bash
sudo certbot --nginx -d novo-dominio-ou-subdominio.com
```
