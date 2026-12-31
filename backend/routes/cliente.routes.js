
import { Router } from 'express';

import {
    criarCliente,
    listarTodosClientes
} from '../controllers/cliente.controller.js';

const router = Router();

// GET /api/clientes
// Lista todos os clientes cadastrados.
router.get('/', listarTodosClientes);;

export default router;
