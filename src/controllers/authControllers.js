import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';



export async function register(req,res){
    const {name, email, senha} = req.body ?? {}

    if(!name || !email || !senha){
        return res.status(400).json({error:'Nome, e-mail e senha são obrigatórios'})
    }

    if(typeof senha!== 'string' || senha.length < 8){
        return res.status(400).json({error: 'A senha deve ter no mínimo 8 caracteres'})
    }

    const existe = await prisma.user.findUnique({where : {email}})

    if(existe){
        return res.status(409).json({error:'E-mail já cadastrado'})
    }
    
    const hash = await bcrypt.hash(senha,10)

    const user = await prisma.user.create({
        data:{name, email, senha: hash},
        select: { id: true, name: true, email: true, createdAt: true } // selecionando somente os dados que devem ir na resposta
    })

    return res.status(201).json(user);

}

export async function login(req,res) {
    const {email, senha} = req.body ?? {}

    if(!email || !senha){
        return res.status(400).json({error: 'E-mail e senha são obrigatórios'})
    }

    const user = await prisma.user.findUnique({where: {email}})
    const senhaCorreta = user &&(await bcrypt.compare(senha, user.senha))

    if(!senhaCorreta){
        return res.status(401).json({error: 'Senha ou Email inválidos'})
    }

    const token = jwt.sign({id: user.id}, process.env.JWT_SECRET,{
        expiresIn: process.env.JWT_EXPIRES_IN
    })

    return res.json({ token });
    
}