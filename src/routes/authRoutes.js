import { Router } from 'express';
import { login } from '../controllers/authController.js';

// Capa de Rutas: único rol es recibir la solicitud HTTP y delegarla al controlador.

const router = Router();

router.post('/login', login);

export default router;
