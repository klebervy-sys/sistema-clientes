
import { describe, it, expect } from 'vitest';

import {
    criarClienteSchema,
    atualizarClienteSchema,
    adicionarEnderecoSchema
} from '../validators/cliente.validator.js';


// ==========================================
// DADOS DE TESTE
// ==========================================

const clienteValido = {
    nome: 'João da Silva',
    telefone: '85999999999',
    email: 'JOAO@EMAIL.COM',
    enderecos: [
        {
            cep: '60000-000',
            logradouro: 'Rua A',
            numero: '100',
            complemento: '',
            bairro: 'Centro',
            cidade: 'Fortaleza',
            estado: 'ce'
        }
    ]
};


// ==========================================
// TESTES DO CADASTRO DE CLIENTE
// ==========================================

describe('Validação de clientes', () => {

    it('Deve aceitar um cliente válido', () => {

        const resultado = criarClienteSchema.safeParse(clienteValido);

        expect(resultado.success).toBe(true);

        expect(resultado.data.email).toBe('joao@email.com');

        expect(resultado.data.enderecos[0].estado).toBe('CE');

    });


    it('Deve rejeitar um e-mail inválido', () => {

        const dados = {
            ...clienteValido,
            email: 'email-invalido'
        };

        const resultado = criarClienteSchema.safeParse(dados);

        expect(resultado.success).toBe(false);

    });


    it('Deve rejeitar um cliente sem endereço', () => {

        const dados = {
            ...clienteValido,
            enderecos: []
        };

        const resultado = criarClienteSchema.safeParse(dados);

        expect(resultado.success).toBe(false);

    });


    it('Deve rejeitar um telefone com caracteres inválidos', () => {

        const dados = {
            ...clienteValido,
            telefone: 'telefone-abc'
        };

        const resultado = criarClienteSchema.safeParse(dados);

        expect(resultado.success).toBe(false);

    });

});


// ==========================================
// TESTES DOS ENDEREÇOS
// ==========================================

describe('Validação de endereços', () => {

    it('Deve aceitar um endereço válido', () => {

        const resultado = adicionarEnderecoSchema.safeParse(
            clienteValido.enderecos[0]
        );

        expect(resultado.success).toBe(true);

    });


    it('Deve rejeitar um CEP inválido', () => {

        const endereco = {
            ...clienteValido.enderecos[0],
            cep: '123'
        };

        const resultado = adicionarEnderecoSchema.safeParse(endereco);

        expect(resultado.success).toBe(false);

    });

});


// ==========================================
// TESTES DE ATUALIZAÇÃO
// ==========================================

describe('Validação de atualização de clientes', () => {

    it('Deve aceitar os dados de atualização', () => {

        const dados = {
            nome: 'Maria da Silva',
            telefone: '85988887777',
            email: 'maria@email.com'
        };

        const resultado = atualizarClienteSchema.safeParse(dados);

        expect(resultado.success).toBe(true);

    });

});
