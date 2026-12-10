import {Router} from 'express'

import { listar } from '../controllers/categoryControllers.js'
import { auth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', auth, listar)

export default router