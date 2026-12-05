
import axios from "axios";
import { API_BASE_URL } from "../../Config";

export type EstatisticasActionInput = {
    dataIN?: string;
    dataFN?: string;
};

export type EstatisticasActionOutput = {
    status: EstatisticasStatus;
    data: EstatisticasData | null;
    message: string;
};

export type EstatisticasStatus = 'SUCCESS' | 'UNAUTHORIZED' | 'UNKNOWN';

export type EstatisticasData = {
    filtros: {
        dataIN: string | null;
        dataFN: string | null;
    };

    resumo: {
        totalReservas: number;
        reservasStatus1: number;
        reservasStatus0: number;
        reservasFuturas: number;
        horasReservadas: number;
        totalUsuarios: number;
        totalSalas: number;
    };

    reservasMensais: {
        mes: string;
        total: number;
    }[];

    salasMaisReservadas: {
        sala: string;
        total: number;
    }[];

    usuariosMaisAtivos: {
        usuario: string;
        total: number;
    }[];
};

export class EstatisticasAction {
    static async execute(
        input: EstatisticasActionInput = {}
    ): Promise<EstatisticasActionOutput> {
        try {
            const response = await axios.get(
                `${API_BASE_URL}/adminPaths/Estatisticas`,
                {
                    params: {
                        dataIN: input.dataIN,
                        dataFN: input.dataFN
                    },
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    withCredentials: true
                }
            );

            const { success, data, message } = response.data;

            if (success) {
                return {
                    status: 'SUCCESS',
                    data: data as EstatisticasData,
                    message: message || 'Estatísticas carregadas com sucesso.'
                };
            }

            return {
                status: 'UNKNOWN',
                data: null,
                message: message || 'Não foi possível carregar as estatísticas.'
            };

        } catch (error: any) {
            if (error.response?.status === 401 || error.response?.status === 403) {
                return {
                    status: 'UNAUTHORIZED',
                    data: null,
                    message: error.response?.data?.message || 'Acesso não autorizado.'
                };
            }

            return {
                status: 'UNKNOWN',
                data: null,
                message: 'Erro de conexão ao carregar estatísticas.'
            };
        }
    }
}
