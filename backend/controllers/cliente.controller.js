
import { criarClienteSchema } from '../validators/cliente.validator.js';

import {
    listarClientes,
    cadastrarCliente
} from '../services/cliente.service.js';

// Controlador responsável por listar os clientes.
export async function listarTodosClientes(req, res, next) {
    try {
        // 1. Solicita ao Service a lista de clientes.
        const clientes = await listarClientes();

        // 2. Retorna HTTP 200 com os clientes encontrados.
        return res.status(200).json({
            success: true,
            total: clientes.length,
            data: clientes
        });

    } catch (erro) {
        // Encaminha erros para o middleware global.
        return next(erro);
    }
}

// Controlador responsável pelo cadastro de clientes.
export async function criarCliente(req, res, next) {
    try {
        // 1. Valida os dados recebidos na requisição.
        const validacao = criarClienteSchema.safeParse(req.body);

        // 2. Se houver dados inválidos, retorna HTTP 400.
        if (!validacao.success) {
            return res.status(400).json({
                success: false,
                message: 'Dados inválidos. Verifique os campos informados.',
                errors: validacao.error.issues.map((erro) => ({
                    campo: erro.path.join('.'),
                    mensagem: erro.message
                }))
            });
        }

        // 3. Encaminha os dados validados para o Service.
        const cliente = await cadastrarCliente(validacao.data);

        // 4. Retorna HTTP 201 após o cadastro bem-sucedido.
        return res.status(201).json({
            success: true,
            message: 'Cliente cadastrado com sucesso.',
            data: cliente
        });

    } catch (erro) {
        // Encaminha erros para o middleware global.
        return next(erro);
    }
}
