import express from 'express';
import cors from 'cors';

import { errorMiddleware } from './middlewares/error.middleware.js';
import clienteRoutes from './routes/cliente.routes.js';

const app = express();

app.use(cors({
    origin: 'http://127.0.0.1:8080'
}));

app.use(express.json());

app.use('/api/clientes', clienteRoutes);

// Rota para verificar se a API está funcionando.
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'OK',
        message: 'API funcionando corretamente!'
    });
});

// Tratamento de rotas inexistentes.
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Rota não encontrada.'
    });
});

// Middleware global de erros (deve ficar por último).
app.use(errorMiddleware);

export default app;
