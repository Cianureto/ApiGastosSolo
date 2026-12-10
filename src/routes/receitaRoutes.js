import { Router } from 'express';
import { auth } from '../middlewares/authMiddleware.js';
import { listar, buscar, criar, atualizar, remover } from '../controllers/receitasControllers.js';

const router = Router();

router.use(auth); // todas as rotas abaixo exigem token

router.get('/', listar);
router.get('/:id', buscar);
router.post('/', criar);
router.put('/:id', atualizar);
router.delete('/:id', remover);

export default router;