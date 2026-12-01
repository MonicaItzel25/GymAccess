// routes/auth.routes.js
// Rutas de autenticación: POST /login, GET /me y POST /password. ES Modules.

import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { reglasLogin, passwordChangeRules } from '../validators/auth.validators.js';
import { validar } from '../validators/validar.js';
import { login, yo, updatePassword } from '../controllers/auth.controller.js';

const router = Router();

router.post('/login', reglasLogin, validar, login);
router.get('/me', autenticar, yo);
router.post('/password', autenticar, passwordChangeRules, validar, updatePassword);

export default router;
