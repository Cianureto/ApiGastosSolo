import jwt from 'jsonwebtoken'

export function auth (req, res, next){
    const header = req.headers.authorization; // chega no cabecalho no formado Bearer eyygfs

    if(!header){
        return res.status(401).json({error: 'Token não informado '})
    }

    const [tipo, token] = header.split(' ') // separa a palavra Bearer

    if(tipo !== 'Bearer' || !token){
        return res.status(401).json({ error: 'Token mal formatado' })
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        // confere se o token foi assinado com o seu JWT_SECRET e se não expirou
        req.user = { id: payload.id };
        // guarda o id do usuário na requisição. Assim o controller sabe quem está chamando, sem confiar em nada que venha no corpo.
        return next();
    } catch {
        return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
}