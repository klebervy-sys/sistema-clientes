
const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Função central para realizar requisições à API.
 */
async function fazerRequisicao(endpoint, options = {}) {
    const resposta = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            dados.message || 'Erro ao comunicar com o servidor.'
        );
    }

    return dados;
}

/**
 * Testa a comunicação com a API.
 */
async function testarAPI() {
    try {
        const resposta = await fazerRequisicao('/health');

        console.log('API conectada:', resposta.message);

        return resposta;
    } catch (erro) {
        console.error('Falha na comunicação com a API:', erro.message);
        throw erro;
    }
}
