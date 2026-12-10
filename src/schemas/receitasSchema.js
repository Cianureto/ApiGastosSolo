import { z } from 'zod';

export const receitaSchema = z.object({
  title: z
    .string({ error: 'O título é obrigatório' })
    .trim()
    .min(1, 'O título é obrigatório')
    .max(100, 'O título deve ter até 100 caracteres'),

  ingredients: z
    .string({ error: 'Os ingredientes são obrigatórios' })
    .trim()
    .min(1, 'Os ingredientes são obrigatórios'),

  instructions: z
    .string({ error: 'O modo de preparo é obrigatório' })
    .trim()
    .min(1, 'O modo de preparo é obrigatório'),

  prepTime: z
    .number({ error: 'O tempo de preparo deve ser um número' })
    .int('O tempo de preparo deve ser em minutos inteiros')
    .positive('O tempo de preparo deve ser maior que zero'),

  servings: z
    .number({ error: 'As porções devem ser um número' })
    .int('As porções devem ser um número inteiro')
    .positive('As porções devem ser maiores que zero'),

  difficulty: z
    .enum(['FACIL', 'MEDIA', 'DIFICIL'], { error: 'A dificuldade deve ser FACIL, MEDIA ou DIFICIL' })
    .optional(),

  categoryId: z
    .number({ error: 'O categoryId é obrigatório' })
    .int()
    .positive(),
});