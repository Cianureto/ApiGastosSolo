import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { receitaSchema } from '../schemas/receitasSchema.js';

// Valida o corpo com o Zod e confere se a categoria existe.
// Devolve { erro } se algo estiver errado, ou { dados } com os campos já limpos.
async function validar(body) {
  const resultado = receitaSchema.safeParse(body ?? {});

  if (!resultado.success) {
    return { erro: { error: 'Dados inválidos', campos: z.flattenError(resultado.error).fieldErrors } };
  }

  const categoria = await prisma.category.findUnique({ where: { id: resultado.data.categoryId } });
  if (!categoria) {
    return { erro: { error: 'Categoria não encontrada' } };
  }

  return { dados: resultado.data };
}

export async function criar(req, res) {
  const { erro, dados } = await validar(req.body);
  if (erro) {
    return res.status(400).json(erro);
  }

  const receita = await prisma.receitas.create({
    data: { ...dados, userId: req.user.id },
    include: { category: true },
  });

  return res.status(201).json(receita);
}

export async function atualizar(req, res) {
  const existente = await buscarDoUsuario(req);
  if (!existente) {
    return res.status(404).json({ error: 'Receita não encontrada' });
  }

  const { erro, dados } = await validar(req.body);
  if (erro) {
    return res.status(400).json(erro);
  }

  const receita = await prisma.receitas.update({
    where: { id: existente.id },
    data: dados,
    include: { category: true },
  });

  return res.json(receita);
}

// Busca uma receita pelo id, mas só se ela for do usuário logado.
async function buscarDoUsuario(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return null;

  return prisma.receitas.findFirst({
    where: { id, userId: req.user.id },
    include: { category: true },
  });
}

export async function listar(req, res) {
  const where = { userId: req.user.id };

  if (req.query.categoryId !== undefined) {
    const categoryId = Number(req.query.categoryId);
    if (!Number.isInteger(categoryId)) {
      return res.status(400).json({ error: 'categoryId inválido' });
    }
    where.categoryId = categoryId;
  }

  const receitas = await prisma.receitas.findMany({
    where,
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  });

  return res.json(receitas);
}

export async function buscar(req, res) {
  const receita = await buscarDoUsuario(req);
  if (!receita) {
    return res.status(404).json({ error: 'Receita não encontrada' });
  }
  return res.json(receita);
}

export async function remover(req, res) {
  const existente = await buscarDoUsuario(req);
  if (!existente) {
    return res.status(404).json({ error: 'Receita não encontrada' });
  }

  await prisma.receitas.delete({ where: { id: existente.id } });

  return res.status(204).send();
}


// VERSÃO ANTIGA (sem Zod) - só para consulta
// import { prisma } from '../lib/prisma.js';

// const DIFICULDADES = ['FACIL', 'MEDIA', 'DIFICIL'];

// // Confere o corpo da requisição. Devolve a mensagem de erro, ou null se estiver tudo certo.
// async function validar(body) {
//   const { title, ingredients, instructions, prepTime, servings, difficulty, categoryId } = body ?? {};

//   if (typeof title !== 'string' || !title.trim() || title.length > 100) {
//     return 'O título é obrigatório e deve ter até 100 caracteres';
//   }
//   if (typeof ingredients !== 'string' || !ingredients.trim()) {
//     return 'Os ingredientes são obrigatórios';
//   }
//   if (typeof instructions !== 'string' || !instructions.trim()) {
//     return 'O modo de preparo é obrigatório';
//   }
//   if (!Number.isInteger(prepTime) || prepTime <= 0) {
//     return 'O tempo de preparo deve ser um número inteiro de minutos, maior que zero';
//   }
//   if (!Number.isInteger(servings) || servings <= 0) {
//     return 'As porções devem ser um número inteiro maior que zero';
//   }
//   if (difficulty !== undefined && !DIFICULDADES.includes(difficulty)) {
//     return 'A dificuldade deve ser FACIL, MEDIA ou DIFICIL';
//   }
//   if (!Number.isInteger(categoryId)) {
//     return 'O categoryId é obrigatório';
//   }

//   const categoria = await prisma.category.findUnique({ where: { id: categoryId } });
//   if (!categoria) {
//     return 'Categoria não encontrada';
//   }

//   return null;
// }

// // Monta só os campos permitidos. Assim ninguém consegue mandar "userId" ou "id" no corpo.
// function dadosDaReceita(body) {
//   const { title, ingredients, instructions, prepTime, servings, difficulty, categoryId } = body;
//   return { title, ingredients, instructions, prepTime, servings, difficulty, categoryId };
// }

// // Busca uma receita pelo id, mas só se ela for do usuário logado.
// async function buscarDoUsuario(req) {
//   const id = Number(req.params.id);
//   if (!Number.isInteger(id)) return null;

//   return prisma.receitas.findFirst({
//     where: { id, userId: req.user.id },
//     include: { category: true },
//   });
// }

// export async function listar(req, res) {
//   const where = { userId: req.user.id };

//   if (req.query.categoryId !== undefined) {
//     const categoryId = Number(req.query.categoryId);
//     if (!Number.isInteger(categoryId)) {
//       return res.status(400).json({ error: 'categoryId inválido' });
//     }
//     where.categoryId = categoryId;
//   }

//   const receitas = await prisma.receitas.findMany({
//     where,
//     include: { category: true },
//     orderBy: { createdAt: 'desc' },
//   });

//   return res.json(receitas);
// }

// export async function buscar(req, res) {
//   const receita = await buscarDoUsuario(req);
//   if (!receita) {
//     return res.status(404).json({ error: 'Receita não encontrada' });
//   }
//   return res.json(receita);
// }

// export async function criar(req, res) {
//   const erro = await validar(req.body);
//   if (erro) {
//     return res.status(400).json({ error: erro });
//   }

//   const receita = await prisma.receitas.create({
//     data: { ...dadosDaReceita(req.body), userId: req.user.id },
//     include: { category: true },
//   });

//   return res.status(201).json(receita);
// }

// export async function atualizar(req, res) {
//   const existente = await buscarDoUsuario(req);
//   if (!existente) {
//     return res.status(404).json({ error: 'Receita não encontrada' });
//   }

//   const erro = await validar(req.body);
//   if (erro) {
//     return res.status(400).json({ error: erro });
//   }

//   const receita = await prisma.receitas.update({
//     where: { id: existente.id },
//     data: dadosDaReceita(req.body),
//     include: { category: true },
//   });

//   return res.json(receita);
// }

// export async function remover(req, res) {
//   const existente = await buscarDoUsuario(req);
//   if (!existente) {
//     return res.status(404).json({ error: 'Receita não encontrada' });
//   }

//   await prisma.receitas.delete({ where: { id: existente.id } });

//   return res.status(204).send();
// }