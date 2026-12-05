/* eslint-disable @typescript-eslint/no-explicit-any */

import { Request, Response } from 'express';
import { pool } from '../server';
import { RowDataPacket } from 'mysql2';

// Interface auxiliar para executar consultas utilizando Promises
const queryDatabase = <T extends RowDataPacket[]>(
    query: string,
    params: any[] = []
): Promise<T> => {
    return new Promise((resolve, reject) => {
        pool.query(query, params, (error, results) => {
            if (error) {
                return reject(error);
            }

            resolve(results as T);
        });
    });
};

// Serviço responsável por retornar as estatísticas do sistema
export const EstatisticasAction = async (
    req: Request,
    res: Response
) => {
    try {
        // Verifica a autenticação
        if (!req.session || !req.session.userId) {
            return res.status(401).json({
                success: false,
                message: 'Usuário não autenticado'
            });
        }

        // Verifica se o usuário possui permissões administrativas
        const usuarios = await queryDatabase(
            'SELECT usertype FROM cadastro WHERE id = ?',
            [req.session.userId]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        if (usuarios[0].usertype !== 'Administrador') {
            return res.status(403).json({
                success: false,
                message: 'Acesso permitido apenas para administradores'
            });
        }

        // Filtros opcionais
        const { dataIN, dataFN } = req.query;

        // Validação das datas recebidas
        const validarData = (data: unknown): boolean => {
            if (typeof data !== 'string') return false;

            if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
                return false;
            }

            const date = new Date(`${data}T00:00:00Z`);

            return !isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === data;
        };

        if (dataIN && !validarData(dataIN)) {
            return res.status(400).json({
                success: false,
                message: 'Data inicial inválida. Utilize YYYY-MM-DD.'
            });
        }

        if (dataFN && !validarData(dataFN)) {
            return res.status(400).json({
                success: false,
                message: 'Data final inválida. Utilize YYYY-MM-DD.'
            });
        }

        if (
            dataIN &&
            dataFN &&
            String(dataIN) > String(dataFN)
        ) {
            return res.status(400).json({
                success: false,
                message: 'A data inicial não pode ser posterior à data final.'
            });
        }

        // Construção dos filtros de período
        let filtroData = '';
        const parametros: any[] = [];

        if (dataIN) {
            filtroData += ' AND r.dataAgendamentoInicial >= ?';
            parametros.push(dataIN);
        }

        if (dataFN) {
            filtroData += ' AND r.dataAgendamentoInicial < DATE_ADD(?, INTERVAL 1 DAY)';
            parametros.push(dataFN);
        }

        // 1. Estatísticas gerais
        const sqlResumo = `
            SELECT
                COUNT(r.id) AS totalReservas,

                SUM(CASE
                    WHEN r.status = 1 THEN 1
                    ELSE 0
                END) AS reservasStatus1,

                SUM(CASE
                    WHEN r.status = 0 THEN 1
                    ELSE 0
                END) AS reservasStatus0,

                SUM(CASE
                    WHEN r.dataAgendamentoInicial > NOW()
                    THEN 1 ELSE 0
                END) AS reservasFuturas,

                COALESCE(
                    SUM(
                        TIMESTAMPDIFF(
                            MINUTE,
                            r.dataAgendamentoInicial,
                            r.dataAgendamentoFinal
                        )
                    ) / 60,
                    0
                ) AS horasReservadas

            FROM reservas r
            WHERE 1 = 1 ${filtroData}
        `;

        // 2. Quantidade de usuários e salas cadastrados
        const sqlCadastros = `
            SELECT
                (SELECT COUNT(*) FROM cadastro)
                    AS totalUsuarios,

                (SELECT COUNT(*) FROM salas)
                    AS totalSalas
        `;

        // 3. Quantidade de reservas por mês

        const sqlReservasMensais = `
            SELECT
                DATE_FORMAT(
                    r.dataAgendamentoInicial,
                    '%Y-%m'
                ) AS mes,
            
                COUNT(r.id) AS quantidade
            
            FROM reservas r
            WHERE 1 = 1 ${filtroData}
            
            GROUP BY
                DATE_FORMAT(
                    r.dataAgendamentoInicial,
                    '%Y-%m'
                )
            
            ORDER BY
                DATE_FORMAT(
                    r.dataAgendamentoInicial,
                    '%Y-%m'
                )
        `;


        // 4. Salas mais reservadas
        const sqlSalasMaisReservadas = `
            SELECT
                s.id,
                s.nome,
                COUNT(r.id) AS quantidadeReservas

            FROM salas s

            LEFT JOIN reservas r
                ON r.sala = s.id
                ${filtroData.replace(/\br\./g, 'r.')}

            GROUP BY s.id, s.nome

            ORDER BY quantidadeReservas DESC

            LIMIT 10
        `;

        // 5. Usuários que mais realizaram reservas
        const sqlUsuariosMaisAtivos = `
            SELECT
                c.id,
                c.usuario,
                COUNT(r.id) AS quantidadeReservas

            FROM cadastro c

            LEFT JOIN reservas r
                ON r.usuario = c.id
                ${filtroData}

            GROUP BY c.id, c.usuario

            ORDER BY quantidadeReservas DESC

            LIMIT 10
        `;

        // Executa as consultas
        const [
            resumo,
            cadastros,
            reservasMensais,
            salasMaisReservadas,
            usuariosMaisAtivos
        ] = await Promise.all([
            queryDatabase(sqlResumo, parametros),
            queryDatabase(sqlCadastros),
            queryDatabase(sqlReservasMensais, parametros),
            queryDatabase(sqlSalasMaisReservadas, parametros),
            queryDatabase(sqlUsuariosMaisAtivos, parametros)
        ]);

        // Retorna todas as estatísticas
        return res.json({
            success: true,

            message: 'Estatísticas carregadas com sucesso!',

            data: {
                filtros: {
                    dataIN: dataIN || null,
                    dataFN: dataFN || null
                },

                resumo: {
                    totalReservas: Number(resumo[0]?.totalReservas || 0),
                    reservasStatus1: Number(resumo[0]?.reservasStatus1 || 0),
                    reservasStatus0: Number(resumo[0]?.reservasStatus0 || 0),
                    reservasFuturas: Number(resumo[0]?.reservasFuturas || 0),
                    horasReservadas: Number(resumo[0]?.horasReservadas || 0),

                    totalUsuarios: Number(cadastros[0]?.totalUsuarios || 0),
                    totalSalas: Number(cadastros[0]?.totalSalas || 0)
                },

                reservasMensais: reservasMensais.map(item => ({
                    mes: item.mes,
                    quantidade: Number(item.quantidade)
                })),

                salasMaisReservadas: salasMaisReservadas.map(item => ({
                    id: item.id,
                    nome: item.nome,
                    quantidadeReservas: Number(item.quantidadeReservas)
                })),

                usuariosMaisAtivos: usuariosMaisAtivos.map(item => ({
                    id: item.id,
                    usuario: item.usuario,
                    quantidadeReservas: Number(item.quantidadeReservas)
                })),
            }
        });

    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro ao carregar estatísticas do sistema.'
        });
    }
};
