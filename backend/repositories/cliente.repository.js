
import { pool } from '../config/database.js';

// Lista todos os clientes cadastrados.
export async function listar(db = pool) {
    const resultado = await db.query(`
        SELECT
            id,
            nome,
            telefone,
            email,
            created_at,
            updated_at
        FROM clientes
        ORDER BY id ASC
    `);

    return resultado.rows;
}

// Busca um cliente pelo identificador.
export async function buscarPorId(id, db = pool) {
    const resultado = await db.query(
        `
        SELECT
            id,
            nome,
            telefone,
            email,
            created_at,
            updated_at
        FROM clientes
        WHERE id = $1
        `,
        [id]
    );

    return resultado.rows[0] || null;
}

// Busca um cliente pelo e-mail.
export async function buscarPorEmail(email, db = pool) {
    const resultado = await db.query(
        `
        SELECT
            id,
            nome,
            telefone,
            email,
            created_at,
            updated_at
        FROM clientes
        WHERE email = $1
        `,
        [email]
    );

    return resultado.rows[0] || null;
}

// Cadastra um novo cliente.
export async function criar(dadosCliente, db = pool) {
    const { nome, telefone, email } = dadosCliente;

    const resultado = await db.query(
        `
        INSERT INTO clientes (nome, telefone, email)
        VALUES ($1, $2, $3)
        RETURNING
            id,
            nome,
            telefone,
            email,
            created_at,
            updated_at
        `,
        [nome, telefone, email]
    );

    return resultado.rows[0];
}


// Cadastra um endereço vinculado a um cliente.
export async function criarEndereco(dadosEndereco, idCliente, db = pool) {
    const {
        cep,
        logradouro,
        numero,
        complemento,
        bairro,
        cidade,
        estado
    } = dadosEndereco;

    const resultado = await db.query(
        `
        INSERT INTO enderecos (
            id_cliente,
            cep,
            logradouro,
            numero,
            complemento,
            bairro,
            cidade,
            estado
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING
            id,
            id_cliente,
            cep,
            logradouro,
            numero,
            complemento,
            bairro,
            cidade,
            estado,
            created_at,
            updated_at
        `,
        [
            idCliente,
            cep,
            logradouro,
            numero,
            complemento,
            bairro,
            cidade,
            estado
        ]
    );

    return resultado.rows[0];
}