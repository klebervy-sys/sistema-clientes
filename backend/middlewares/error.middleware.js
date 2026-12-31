

// ==========================================
// 1. MIDDLEWARE CENTRALIZADO DE ERROS
// ==========================================

export function errorMiddleware(error, req, res, next) {

    // Registra o erro no terminal para facilitar
    // a identificação de problemas durante o desenvolvimento.
    console.error('Erro na aplicação:', error);


    // Verifica se a resposta HTTP já começou a ser enviada.
    // Nesse caso, delega o tratamento ao Express.
    if (res.headersSent) {
        return next(error);
    }


    // ======================================
    // 2. ERROS DO POSTGRESQL
    // ======================================

    // Violação de campo UNIQUE.
    // Exemplo: tentativa de cadastrar um e-mail repetido.
    if (error.code === '23505') {

        return res.status(409).json({
            success: false,
            message: 'Este registro já está cadastrado.'
        });

    }


    // Violação de chave estrangeira.
    // Exemplo: tentativa de cadastrar endereço
    // vinculado a um cliente inexistente.
    if (error.code === '23503') {

        return res.status(409).json({
            success: false,
            message: 'Operação não permitida devido a um relacionamento existente.'
        });

    }


    // Violação de campo obrigatório no PostgreSQL.
    if (error.code === '23502') {

        return res.status(400).json({
            success: false,
            message: 'Um ou mais campos obrigatórios não foram preenchidos.'
        });

    }


    // ======================================
    // 3. ERROS PERSONALIZADOS DA APLICAÇÃO
    // ======================================

    const status = error.statusCode || error.status || 500;


    // ======================================
    // 4. RESPOSTA PADRONIZADA
    // ======================================

    return res.status(status).json({

        success: false,

        message: status >= 500
            ? 'Erro interno do servidor.'
            : error.message

    });

}
