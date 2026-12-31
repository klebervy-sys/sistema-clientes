
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
    criarCliente,
    listarTodosClientes
} from '../controllers/cliente.controller.js';

import {
    cadastrarCliente,
    listarClientes
} from '../services/cliente.service.js';

// Simula o Service para testar o Controller isoladamente.
vi.mock('../services/cliente.service.js', () => ({
    cadastrarCliente: vi.fn(),
    listarClientes: vi.fn()
}));

describe('Controller de clientes', () => {

    let req;
    let res;
    let next;

    const dadosValidos = {
        nome: 'João da Silva',
        telefone: '(85) 99999-9999',
        email: 'joao@email.com',
        enderecos: [
            {
                cep: '60000-000',
                logradouro: 'Rua Central',
                numero: '100',
                complemento: '',
                bairro: 'Centro',
                cidade: 'Fortaleza',
                estado: 'ce'
            }
        ]
    };

    beforeEach(() => {
        vi.clearAllMocks();

        req = {
            body: structuredClone(dadosValidos)
        };

        res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        };

        next = vi.fn();
    });

    it('Deve cadastrar cliente e retornar HTTP 201', async () => {
        const clienteCriado = {
            id: '1',
            nome: 'João da Silva',
            telefone: '(85) 99999-9999',
            email: 'joao@email.com',
            enderecos: [
                {
                    id: '10',
                    id_cliente: '1',
                    cidade: 'Fortaleza'
                }
            ]
        };

        cadastrarCliente.mockResolvedValue(clienteCriado);

        await criarCliente(req, res, next);

        expect(cadastrarCliente).toHaveBeenCalledWith({
            ...dadosValidos,
            enderecos: [
                {
                    ...dadosValidos.enderecos[0],
                    estado: 'CE'
                }
            ]
        });

        expect(res.status).toHaveBeenCalledWith(201);

        expect(res.json).toHaveBeenCalledWith({
            success: true,
            message: 'Cliente cadastrado com sucesso.',
            data: clienteCriado
        });

        expect(next).not.toHaveBeenCalled();
    });

    it('Deve retornar HTTP 400 quando os dados forem inválidos', async () => {
        req.body.email = 'email-invalido';

        await criarCliente(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                success: false,
                message: 'Dados inválidos. Verifique os campos informados.',
                errors: expect.arrayContaining([
                    expect.objectContaining({
                        campo: 'email'
                    })
                ])
            })
        );

        expect(cadastrarCliente).not.toHaveBeenCalled();

        expect(next).not.toHaveBeenCalled();
    });

    it('Deve encaminhar erros do Service para o middleware', async () => {
        const erro = new Error('Erro simulado no Service.');

        cadastrarCliente.mockRejectedValue(erro);

        await criarCliente(req, res, next);

        expect(next).toHaveBeenCalledWith(erro);

        expect(res.status).not.toHaveBeenCalled();

        expect(res.json).not.toHaveBeenCalled();
    });

    // TESTES DA LISTAGEM DE CLIENTES

    it('Deve listar clientes e retornar HTTP 200', async () => {
        const clientes = [
            {
                id: '1',
                nome: 'João da Silva',
                email: 'joao@email.com'
            },
            {
                id: '2',
                nome: 'Maria Oliveira',
                email: 'maria@email.com'
            }
        ];

        listarClientes.mockResolvedValue(clientes);

        await listarTodosClientes(req, res, next);

        expect(listarClientes).toHaveBeenCalledTimes(1);

        expect(res.status).toHaveBeenCalledWith(200);

        expect(res.json).toHaveBeenCalledWith({
            success: true,
            total: 2,
            data: clientes
        });

        expect(next).not.toHaveBeenCalled();
    });

    it('Deve retornar lista vazia quando não houver clientes', async () => {
        listarClientes.mockResolvedValue([]);

        await listarTodosClientes(req, res, next);

        expect(res.status).toHaveBeenCalledWith(200);

        expect(res.json).toHaveBeenCalledWith({
            success: true,
            total: 0,
            data: []
        });

        expect(next).not.toHaveBeenCalled();
    });

    it('Deve encaminhar erros da listagem para o middleware', async () => {
        const erro = new Error('Erro simulado na listagem.');

        listarClientes.mockRejectedValue(erro);

        await listarTodosClientes(req, res, next);

        expect(next).toHaveBeenCalledWith(erro);

        expect(res.status).not.toHaveBeenCalled();

        expect(res.json).not.toHaveBeenCalled();
    });

});
