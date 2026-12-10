import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';

const categorias = ['Doces', 'Salgados', 'Bebidas', 'Massas', 'Saladas'];

const receitas = [
  {
    title: 'Brigadeiro',
    ingredients: '1 lata de leite condensado, 2 colheres de chocolate em pó, 1 colher de manteiga',
    instructions: 'Leve tudo ao fogo baixo, mexendo até desgrudar do fundo da panela. Espere esfriar e enrole.',
    prepTime: 30,
    servings: 20,
    difficulty: 'FACIL',
    categoria: 'Doces',
  },
  {
    title: 'Macarrão ao alho e óleo',
    ingredients: '500 g de espaguete, 6 dentes de alho, azeite, sal, salsinha',
    instructions: 'Cozinhe o macarrão. Doure o alho fatiado no azeite, misture o macarrão e finalize com salsinha.',
    prepTime: 20,
    servings: 4,
    difficulty: 'FACIL',
    categoria: 'Massas',
  },
  {
    title: 'Suco de laranja com cenoura',
    ingredients: '4 laranjas, 1 cenoura, gelo',
    instructions: 'Esprema as laranjas, bata no liquidificador com a cenoura e o gelo, e sirva.',
    prepTime: 10,
    servings: 2,
    difficulty: 'FACIL',
    categoria: 'Bebidas',
  },
];

async function main() {
  // 1. Categorias
  for (const name of categorias) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // 2. Usuário de teste
  const senha = await bcrypt.hash('12345678', 10);
  const user = await prisma.user.upsert({
    where: { email: 'teste@email.com' },
    update: {},
    create: { name: 'Usuário Teste', email: 'teste@email.com', senha },
  });

  // 3. Receitas do usuário de teste
  for (const { categoria, ...dados } of receitas) {
    const existe = await prisma.receitas.findFirst({
      where: { title: dados.title, userId: user.id },
    });
    if (existe) continue;

    const cat = await prisma.category.findUnique({ where: { name: categoria } });

    await prisma.receitas.create({
      data: { ...dados, userId: user.id, categoryId: cat.id },
    });
  }

  console.log('Seed concluído: categorias, usuário de teste e receitas.');
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());