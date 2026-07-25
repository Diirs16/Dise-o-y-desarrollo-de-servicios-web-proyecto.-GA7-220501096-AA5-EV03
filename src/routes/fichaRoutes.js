import { Router } from 'express';
import { getFichas, createFicha } from '../controllers/fichaController.js';

// Capa de Rutas: único rol es recibir la solicitud HTTP y pasarle el turno al controlador.

const router = Router();

router.get('/', getFichas);
router.post('/', createFicha);

export default router;
