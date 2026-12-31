import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {throw new Error('A variável DATABASE_URL não foi configurada.');}

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 20000
});

pool.on('error', (error) => {console.error('Erro inesperado no pool PostgreSQL:',error.message);});

export async function testarConexao() {const resultado = await pool.query('SELECT NOW() AS data_atual');

    return resultado.rows[0];
}
