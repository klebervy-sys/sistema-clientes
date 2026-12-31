
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
    connect: vi.fn(),
    query: vi.fn(),
    release: vi.fn(),
    buscarPorEmail: vi.fn(),
    criar: vi.fn(),
    criarEndereco: vi.fn()
}));

vi.mock('../config/database.js', () => ({
    pool: {
        connect: mocks.connect
    }
}));

vi.mock('../repositories/cliente.repository.js', () => ({
    buscarPorEmail: mocks.buscarPorEmail,
    criar: mocks.criar,
    criarEndereco: mocks.criarEndereco
}));

import { cadastrarCliente } from '../services/cliente.service.js';

describe('Service de clientes', () => {

    const dadosCliente = {
        nome: 'João da Silva',
        telefone: '85999999999',
        email: 'joao@email.com',
        enderecos: [
            {
                cep: '60000-000',
                logradouro: 'Rua A',
                numero: '100',
                complemento: '',
                bairro: 'Centro',
                cidade: 'Fortaleza',
                estado: 'CE'
            }
        ]
    };

    beforeEach(() => {
        vi.clearAllMocks();

        mocks.connect.mockResolvedValue({
            query: mocks.query,
            release: mocks.release
        });

        mocks.query.mockResolvedValue({ rows: [] });

        mocks.buscarPorEmail.mockResolvedValue(null);

        mocks.criar.mockResolvedValue({
            id: '1',
            nome: 'João da Silva',
            telefone: '85999999999',
            email: 'joao@email.com'
        });

        mocks.criarEndereco.mockResolvedValue({
            id: '10',
            id_cliente: '1',
            cep: '60000-000'
        });
    });

    it('deve cadastrar cliente e endereço com sucesso', async () => {
        const resultado = await cadastrarCliente(dadosCliente);

        expect(resultado.id).toBe('1');
        expect(resultado.enderecos).toHaveLength(1);

        expect(mocks.query).toHaveBeenCalledWith('BEGIN');
        expect(mocks.query).toHaveBeenCalledWith('COMMIT');

        expect(mocks.criar).toHaveBeenCalledTimes(1);
        expect(mocks.criarEndereco).toHaveBeenCalledTimes(1);

        expect(mocks.release).toHaveBeenCalledTimes(1);
    });

    it('deve impedir cadastro com e-mail já existente', async () => {
        mocks.buscarPorEmail.mockResolvedValue({
            id: '5',
            email: 'joao@email.com'
        });

        await expect(
            cadastrarCliente(dadosCliente)
        ).rejects.toMatchObject({
            statusCode: 409
        });

        expect(mocks.criar).not.toHaveBeenCalled();
        expect(mocks.criarEndereco).not.toHaveBeenCalled();

        expect(mocks.query).toHaveBeenCalledWith('ROLLBACK');
        expect(mocks.release).toHaveBeenCalledTimes(1);
    });

    it('deve executar ROLLBACK quando o cadastro do endereço falhar', async () => {
        mocks.criarEndereco.mockRejectedValue(
            new Error('Falha ao cadastrar endereço.')
        );

        await expect(
            cadastrarCliente(dadosCliente)
        ).rejects.toThrow('Falha ao cadastrar endereço.');

        expect(mocks.query).toHaveBeenCalledWith('BEGIN');
        expect(mocks.query).toHaveBeenCalledWith('ROLLBACK');

        expect(mocks.query).not.toHaveBeenCalledWith('COMMIT');

        expect(mocks.release).toHaveBeenCalledTimes(1);
    });

    it('deve liberar a conexão mesmo quando ocorrer um erro', async () => {
        mocks.buscarPorEmail.mockRejectedValue(
            new Error('Erro de consulta.')
        );

        await expect(
            cadastrarCliente(dadosCliente)
        ).rejects.toThrow('Erro de consulta.');

        expect(mocks.release).toHaveBeenCalledTimes(1);
    });

});
