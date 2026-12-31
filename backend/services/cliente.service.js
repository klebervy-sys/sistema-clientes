
import { pool } from '../config/database.js';

import {
    listar,
    buscarPorEmail,
    criar,
    criarEndereco
} from '../repositories/cliente.repository.js';

// Lista todos os clientes cadastrados.
export async function listarClientes() {
    return await listar();
}

// Cadastra um cliente e seus endereços em uma única transação.
export async function cadastrarCliente(dadosCliente) {
    const client = await pool.connect();

    let transacaoIniciada = false;

    try {
        // 1. Inicia a transação.
        await client.query('BEGIN');
        transacaoIniciada = true;

        // 2. Verifica se o e-mail já está cadastrado.
        const clienteExistente = await buscarPorEmail(
            dadosCliente.email,
            client
        );

        if (clienteExistente) {
            const erro = new Error(
                'Já existe um cliente cadastrado com este e-mail.'
            );

            erro.statusCode = 409;
            throw erro;
        }

        // 3. Cadastra o cliente.
        const cliente = await criar(
            {
                nome: dadosCliente.nome,
                telefone: dadosCliente.telefone,
                email: dadosCliente.email
            },
            client
        );

        // 4. Cadastra os endereços vinculados ao cliente.
        const enderecos = [];

        for (const endereco of dadosCliente.enderecos) {
            const novoEndereco = await criarEndereco(
                endereco,
                cliente.id,
                client
            );

            enderecos.push(novoEndereco);
        }

        // 5. Confirma todas as operações.
        await client.query('COMMIT');
        transacaoIniciada = false;

        // 6. Retorna o cliente com seus endereços.
        return {
            ...cliente,
            enderecos
        };

    } catch (erro) {

        // Desfaz as operações caso alguma etapa falhe.
        if (transacaoIniciada) {
            try {
                await client.query('ROLLBACK');
            } catch (erroRollback) {
                console.error(
                    'Erro ao desfazer a transação:',
                    erroRollback.message
                );
            }
        }

        throw erro;

    } finally {

        // Libera a conexão para reutilização.
        client.release();
    }
}
