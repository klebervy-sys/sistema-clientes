
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Simula o módulo de conexão com PostgreSQL.
vi.mock('../config/database.js', () => ({
    pool: {
        query: vi.fn()
    }
}));

import { pool } from '../config/database.js';

import {
    listar,
    buscarPorId,
    buscarPorEmail,
    criar,
    criarEndereco
} from '../repositories/cliente.repository.js';

describe('Repository de clientes', () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('deve listar todos os clientes', async () => {
        const clientes = [
            { id: '1', nome: 'João da Silva' },
            { id: '2', nome: 'Maria Oliveira' }
        ];

        pool.query.mockResolvedValue({
            rows: clientes
        });

        const resultado = await listar();

        expect(resultado).toEqual(clientes);
        expect(pool.query).toHaveBeenCalledTimes(1);
    });

    it('deve buscar um cliente pelo ID', async () => {
        const cliente = {
            id: '1',
            nome: 'João da Silva',
            telefone: '85999999999',
            email: 'joao@email.com'
        };

        pool.query.mockResolvedValue({
            rows: [cliente]
        });

        const resultado = await buscarPorId('1');

        expect(resultado).toEqual(cliente);

        expect(pool.query).toHaveBeenCalledWith(
            expect.stringContaining('WHERE id = $1'),
            ['1']
        );
    });

    it('deve retornar null quando o cliente não existir', async () => {
        pool.query.mockResolvedValue({
            rows: []
        });

        const resultado = await buscarPorId('999');

        expect(resultado).toBeNull();
    });

    it('deve buscar um cliente pelo e-mail', async () => {
        const cliente = {
            id: '1',
            nome: 'João da Silva',
            email: 'joao@email.com'
        };

        pool.query.mockResolvedValue({
            rows: [cliente]
        });

        const resultado = await buscarPorEmail('joao@email.com');

        expect(resultado).toEqual(cliente);

        expect(pool.query).toHaveBeenCalledWith(
            expect.stringContaining('WHERE email = $1'),
            ['joao@email.com']
        );
    });

    it('deve cadastrar um cliente e retornar seus dados', async () => {
        const cliente = {
            id: '1',
            nome: 'João da Silva',
            telefone: '85999999999',
            email: 'joao@email.com'
        };

        pool.query.mockResolvedValue({
            rows: [cliente]
        });

        const resultado = await criar({
            nome: 'João da Silva',
            telefone: '85999999999',
            email: 'joao@email.com'
        });

        expect(resultado).toEqual(cliente);

        expect(pool.query).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO clientes'),
            [
                'João da Silva',
                '85999999999',
                'joao@email.com'
            ]
        );
    });


    it('deve cadastrar um endereço vinculado a um cliente', async () => {
    const endereco = {
        id: '10',
        id_cliente: '1',
        cep: '60000-000',
        logradouro: 'Rua A',
        numero: '100',
        complemento: '',
        bairro: 'Centro',
        cidade: 'Fortaleza',
        estado: 'CE'
    };

    pool.query.mockResolvedValue({
        rows: [endereco]
    });

    const resultado = await criarEndereco(
        {
            cep: '60000-000',
            logradouro: 'Rua A',
            numero: '100',
            complemento: '',
            bairro: 'Centro',
            cidade: 'Fortaleza',
            estado: 'CE'
        },
        '1'
    );

    expect(resultado).toEqual(endereco);

    expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO enderecos'),
        [
            '1',
            '60000-000',
            'Rua A',
            '100',
            '',
            'Centro',
            'Fortaleza',
            'CE'
        ]
    );
});

});
