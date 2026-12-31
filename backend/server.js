
// ==========================================
// 1. CARREGAMENTO DAS VARIÁVEIS DE AMBIENTE
// ==========================================

// Carrega as variáveis do arquivo .env
// antes de importar os módulos da aplicação.
import 'dotenv/config';


// ==========================================
// 2. IMPORTAÇÃO DOS MÓDULOS
// ==========================================

// Importa a aplicação Express configurada.
import app from './app.js';

// Importa a conexão com PostgreSQL
// e a função responsável por testar a conexão.
import { pool, testarConexao } from './config/database.js';


// ==========================================
// 3. CONFIGURAÇÃO DA PORTA
// ==========================================

// Utiliza a porta definida no .env.
// Caso não exista, utiliza a porta 3000.
const PORT = Number(process.env.PORT) || 3000;


// ==========================================
// 4. INICIALIZAÇÃO DO SERVIDOR
// ==========================================

async function iniciarServidor() {

    try {

        // Primeiro verifica se o PostgreSQL
        // está acessível.
        const resultado = await testarConexao();

        console.log('PostgreSQL conectado com sucesso!');

        console.log('Data e hora do banco:', resultado.data_atual);


        // Somente depois da conexão bem-sucedida
        // inicia o servidor HTTP.
        const server = app.listen(PORT, () => {

            console.log(
                `Servidor executando em http://localhost:${PORT}`
            );

        });


        // ======================================
        // 5. ENCERRAMENTO CONTROLADO
        // ======================================

        let encerrando = false;

        async function encerrarServidor(signal) {

            // Evita executar o encerramento duas vezes.
            if (encerrando) return;

            encerrando = true;

            console.log(`Recebido ${signal}. Encerrando servidor...`);

            // Para de aceitar novas conexões HTTP.
            server.close(async (error) => {

                try {

                    if (error) {
                        console.error('Erro ao encerrar servidor:', error);
                    }

                    // Encerra as conexões do PostgreSQL.
                    await pool.end();

                    console.log('Conexões PostgreSQL encerradas.');
                    console.log('Servidor finalizado.');

                    if (error) {
                        process.exitCode = 1;
                    }

                } catch (erro) {

                    console.error(
                        'Erro durante o encerramento:',
                        erro.message
                    );

                    process.exitCode = 1;

                }

            });

        }


        // Detecta interrupção do terminal.
        process.on('SIGINT', () => {
            encerrarServidor('SIGINT');
        });

        // Detecta solicitação de encerramento do ambiente.
        process.on('SIGTERM', () => {
            encerrarServidor('SIGTERM');
        });


    } catch (error) {

        console.error(
            'Falha ao iniciar a aplicação:',
            error.message
        );

        await pool.end();

        process.exitCode = 1;

    }

}


// ==========================================
// 6. EXECUÇÃO
// ==========================================

iniciarServidor();



