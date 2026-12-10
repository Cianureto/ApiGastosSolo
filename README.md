# API de Receitas

API REST para guardar receitas culinárias. Cada usuário se cadastra, faz login e registra as próprias receitas, organizadas em categorias. As rotas de categorias e receitas são protegidas por JWT, e cada usuário só vê e altera as próprias receitas.

## Tecnologias

- Node.js 22.18 ou superior
- Express 5
- Prisma 7 com MySQL (adapter `@prisma/adapter-mariadb`)
- Zod (validação dos dados das receitas)
- bcryptjs (hash de senhas)
- jsonwebtoken (autenticação JWT)

## Pré-requisitos

- **Node.js 22.18 ou superior** (confira com `node -v`). A API importa o Prisma Client gerado em TypeScript, e o Node só lê arquivos `.ts` direto a partir dessa versão.
- **MySQL 8 ou superior** em execução

## Como executar

### 1. Instalar as dependências

```bash
npm install
```

### 2. Configurar o banco de dados

Crie o banco de dados no MySQL:

```bash
mysql -u root -p -e "CREATE DATABASE ApiReceitas;"
```

Se o seu usuário `root` não tiver senha, rode o comando sem o `-p`.

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

No `.env`, preencha os dados do seu MySQL:

| Variável | Descrição | Exemplo |
|---|---|---|
| `DATABASE_URL` | URL de conexão usada pelo Prisma CLI (migrations e seed) | `mysql://root:suasenha@localhost:3306/ApiReceitas` |
| `DATABASE_HOST` | Host do MySQL | `localhost` |
| `DATABASE_PORT` | Porta do MySQL | `3306` |
| `DATABASE_USER` | Usuário do MySQL | `root` |
| `DATABASE_PASSWORD` | Senha do MySQL (deixe vazio se não houver) | `suasenha` |
| `DATABASE_NAME` | Nome do banco criado acima | `ApiReceitas` |
| `JWT_SECRET` | Segredo usado para assinar os tokens | qualquer texto longo e aleatório |
| `JWT_EXPIRES_IN` | Validade do token | `1d` |
| `PORT` | Porta da API | `3000` |

A `DATABASE_URL` e as variáveis `DATABASE_*` devem apontar para o mesmo banco. A URL é usada pelo Prisma CLI, e as demais pela API em execução. Sem senha, a URL fica `mysql://root:@localhost:3306/ApiReceitas`.

### 3. Criar as tabelas (migrations)

```bash
npx prisma migrate deploy
```

### 4. Gerar o Prisma Client

```bash
npx prisma generate
```

Este passo é obrigatório: o client é gerado em `src/generated/`, pasta que não é versionada. Sem ele, a API não inicia.

### 5. Popular o banco (seed)

```bash
npx prisma db seed
```

O seed cadastra as categorias **Bebidas, Doces, Massas, Saladas e Salgados**, o usuário de teste e 3 receitas desse usuário. Ele pode ser executado mais de uma vez sem duplicar dados.

### 6. Iniciar a API

```bash
npm run dev
```

A API fica disponível em `http://localhost:3000`. Para iniciar sem o modo de observação de arquivos, use `npm start`.

## Usuário de teste

| E-mail | Senha |
|---|---|
| `teste@email.com` | `12345678` |

## Rotas

As rotas marcadas com 🔒 exigem o cabeçalho `Authorization: Bearer <token>`. O token é obtido em `POST /auth/login`.

| Método | Rota | Descrição | Sucesso |
|---|---|---|---|
| POST | `/auth/register` | Cadastra um usuário (`name`, `email`, `senha` com no mínimo 8 caracteres) | 201 |
| POST | `/auth/login` | Faz login com `email` e `senha` e retorna o token JWT | 200 |
| GET 🔒 | `/categories` | Lista as categorias em ordem alfabética | 200 |
| GET 🔒 | `/receitas` | Lista as receitas do usuário logado, da mais recente para a mais antiga. Filtro opcional: `?categoryId=` | 200 |
| GET 🔒 | `/receitas/:id` | Detalha uma receita com a categoria | 200 |
| POST 🔒 | `/receitas` | Cadastra uma receita | 201 |
| PUT 🔒 | `/receitas/:id` | Atualiza uma receita | 200 |
| DELETE 🔒 | `/receitas/:id` | Remove uma receita | 204 |

### Corpo de `POST` e `PUT /receitas`

```json
{
  "title": "Brigadeiro",
  "ingredients": "1 lata de leite condensado, 2 colheres de chocolate em pó, 1 colher de manteiga",
  "instructions": "Leve tudo ao fogo baixo, mexendo até desgrudar do fundo da panela.",
  "prepTime": 30,
  "servings": 20,
  "difficulty": "FACIL",
  "categoryId": 1
}
```

- `title`: obrigatório, até 100 caracteres
- `ingredients`: obrigatório
- `instructions`: modo de preparo, obrigatório
- `prepTime`: tempo de preparo em minutos, número inteiro maior que zero
- `servings`: porções, número inteiro maior que zero
- `difficulty`: opcional, `FACIL`, `MEDIA` ou `DIFICIL` (padrão: `MEDIA`)
- `categoryId`: id de uma categoria existente (veja `GET /categories`)

Os espaços no início e no fim dos textos são removidos, e campos que não estão nesta lista são ignorados. O usuário dono da receita é sempre identificado pelo token: nenhuma rota recebe `userId` no corpo.

### Erros de validação

Quando os dados da receita são inválidos, a resposta `400` lista os problemas por campo:

```json
{
  "error": "Dados inválidos",
  "campos": {
    "title": ["O título é obrigatório"],
    "prepTime": ["O tempo de preparo deve ser um número"]
  }
}
```

### Códigos de erro

| Código | Quando ocorre |
|---|---|
| 400 | Dados inválidos (campo ausente, formato errado, categoria inexistente, filtro `categoryId` inválido) |
| 401 | Token ausente, mal formatado, inválido ou expirado; ou e-mail e senha incorretos no login |
| 404 | Receita inexistente ou pertencente a outro usuário |
| 409 | E-mail já cadastrado |

## Exemplos com curl

```bash
# Login (guarde o token retornado)
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@email.com","senha":"12345678"}'

TOKEN="cole-o-token-aqui"

# Listar as receitas
curl http://localhost:3000/receitas -H "Authorization: Bearer $TOKEN"

# Cadastrar uma receita
curl -X POST http://localhost:3000/receitas \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Salada caprese","ingredients":"tomate, muçarela de búfala, manjericão, azeite","instructions":"Fatie, intercale e regue com azeite.","prepTime":10,"servings":2,"categoryId":5}'
```

## Estrutura do projeto

```
prisma/
  schema.prisma                    Models User, Category e Receitas e seus relacionamentos
  migrations/                      Migrations versionadas
  seed.js                          Categorias, usuário de teste e receitas iniciais
src/
  lib/prisma.js                    Instância única do Prisma Client
  middlewares/authMiddleware.js    Validação do JWT e preenchimento de req.user
  schemas/receitasSchema.js        Regras de validação das receitas (Zod)
  routes/                          Rotas de autenticação, categorias e receitas
  controllers/                     Validação, acesso ao banco e respostas HTTP
  server.js                        Configuração do Express e registro das rotas
prisma.config.ts                   Configuração do Prisma (schema, migrations, seed e URL do banco)
```
