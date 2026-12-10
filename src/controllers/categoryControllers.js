import { prisma } from '../lib/prisma.js';

export async function listar(req,res) {
    const categorias = await prisma.category.findMany({
        orderBy:{name: 'asc'}
    })

    return res.json(categorias)
}