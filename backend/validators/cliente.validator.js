

import { z } from 'zod';


// ==========================================
// 1. VALIDAÇÃO DE ENDEREÇO
// ==========================================

const enderecoSchema = z.object({

    cep: z.string()
        .trim()
        .regex(/^\d{5}-?\d{3}$/, 'CEP inválido.'),

    logradouro: z.string()
        .trim()
        .min(2, 'Informe o logradouro.')
        .max(150, 'Logradouro muito longo.'),

    numero: z.string()
        .trim()
        .min(1, 'Informe o número.')
        .max(20, 'Número muito longo.'),

    complemento: z.string()
        .trim()
        .max(100, 'Complemento muito longo.')
        .optional()
        .default(''),

    bairro: z.string()
        .trim()
        .min(2, 'Informe o bairro.')
        .max(100, 'Bairro muito longo.'),

    cidade: z.string()
        .trim()
        .min(2, 'Informe a cidade.')
        .max(100, 'Cidade muito longa.'),

    estado: z.string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{2}$/, 'Informe uma UF válida.')

});


// ==========================================
// 2. VALIDAÇÃO DOS DADOS DO CLIENTE
// ==========================================

const dadosClienteSchema = z.object({

    nome: z.string()
        .trim()
        .min(3, 'O nome deve ter pelo menos 3 caracteres.')
        .max(120, 'O nome deve ter no máximo 120 caracteres.'),

    telefone: z.string()
        .trim()
        .min(10, 'Telefone muito curto.')
        .max(20, 'Telefone muito longo.')
        .regex(
            /^[+\d\s()-]+$/,
            'Telefone contém caracteres inválidos.'
        ),

    email: z.string()
        .trim()
        .email('Informe um e-mail válido.')
        .max(254, 'E-mail muito longo.')
        .transform(email => email.toLowerCase())

});


// ==========================================
// 3. SCHEMA PARA CADASTRAR CLIENTE
// ==========================================

export const criarClienteSchema = dadosClienteSchema.extend({

    enderecos: z.array(enderecoSchema)
        .min(1, 'O cliente precisa ter pelo menos um endereço.')

});


// ==========================================
// 4. SCHEMA PARA ATUALIZAR CLIENTE
// ==========================================

export const atualizarClienteSchema = dadosClienteSchema;


// ==========================================
// 5. SCHEMA PARA ADICIONAR ENDEREÇO
// ==========================================

export const adicionarEnderecoSchema = enderecoSchema;
