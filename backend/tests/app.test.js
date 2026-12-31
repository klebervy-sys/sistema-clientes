
import { describe, it, expect, vi } from 'vitest';

import request from 'supertest';

import express from 'express';

import app from '../app.js';

import { errorMiddleware } from '../middlewares/error.middleware.js';


// ==========================================
// 1. TESTES DA APLICAÇÃO EXPRESS
// ==========================================

describe('Testes da API', () => {


    // ======================================
    // TESTE 1 - ROTA DE VERIFICAÇÃO
    // ======================================

    it('Deve retornar 200 ao acessar /api/health', async () => {

        const resposta = await request(app)
            .get('/api/health');

        expect(resposta.status).toBe(200);

        expect(resposta.body).toEqual({
            success: true,
            status: 'OK',
            message: 'API funcionando corretamente!'
        });

    });


    // ======================================
    // TESTE 2 - ROTA INEXISTENTE
    // ======================================

    it('Deve retornar 404 para uma rota inexistente', async () => {

        const resposta = await request(app)
            .get('/api/rota-inexistente');

        expect(resposta.status).toBe(404);

        expect(resposta.body).toEqual({
            success: false,
            message: 'Rota não encontrada.'
        });

    });


    // ======================================
    // TESTE 3 - MIDDLEWARE DE ERROS
    // ======================================

    it('Deve retornar 500 quando ocorrer um erro interno', async () => {

        // Cria uma aplicação Express isolada
        // exclusivamente para este teste.
        const appTeste = express();


        // Cria uma rota que provoca um erro.
        appTeste.get('/erro', (req, res, next) => {

            const error = new Error('Erro interno simulado.');

            error.statusCode = 500;

            next(error);

        });


        // Registra o middleware de erros.
        appTeste.use(errorMiddleware);


        // Simula uma requisição HTTP.
        const resposta = await request(appTeste)
            .get('/erro');


        // Verifica o resultado.
        expect(resposta.status).toBe(500);

        expect(resposta.body).toEqual({
            success: false,
            message: 'Erro interno do servidor.'
        });

    });

});
