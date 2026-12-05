
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { PanelLayout } from "../../Core/Components/Layout/PanelLayout";
import { Chart } from "primereact/chart";

import appCalendarIcon from "../../assets/icons/calendar-alt-solid.svg";

import { EstatisticasAction } from "../../Core/Actions/EstatisticasAction";
import type { EstatisticasData } from "../../Core/Actions/EstatisticasAction";

import styles from "../../Core/Css/Owned/Estatísticas.module.css";

export const Estatísticas = () => {
    const [estatisticas, setEstatisticas] = useState<EstatisticasData | null>(null);

    const [dataIN, setDataIN] = useState("");
    const [dataFN, setDataFN] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [chartOptions, setChartOptions] = useState<any>({});

    const carregarEstatisticas = useCallback(async (
        filtros?: { dataIN?: string; dataFN?: string }
    ) => {
        setLoading(true);
        setError("");

        const resultado = await EstatisticasAction.execute({
            dataIN: filtros?.dataIN,
            dataFN: filtros?.dataFN
        });

        if (resultado.status === "SUCCESS" && resultado.data) {
            setEstatisticas(resultado.data);
        } else {
            setEstatisticas(null);
            setError(
                resultado.message ||
                "Não foi possível carregar as estatísticas."
            );
        }

        setLoading(false);
    }, []);

    // Carregamento inicial
    useEffect(() => {
        carregarEstatisticas();
    }, [carregarEstatisticas]);

    // Configurações dos gráficos
    useEffect(() => {
        const documentStyle = getComputedStyle(document.documentElement);

        setChartOptions({
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        usePointStyle: true,
                        color: documentStyle.getPropertyValue("--text-color")
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: documentStyle.getPropertyValue(
                            "--text-color-secondary"
                        )
                    },
                    grid: {
                        display: false
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0,
                        color: documentStyle.getPropertyValue(
                            "--text-color-secondary"
                        )
                    },
                    grid: {
                        color: documentStyle.getPropertyValue(
                            "--surface-border"
                        )
                    }
                }
            }
        });
    }, []);

    // Aplicar filtros
    const aplicarFiltros = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (dataIN && dataFN && dataIN > dataFN) {
            setError("A data inicial não pode ser posterior à data final.");
            return;
        }

        carregarEstatisticas({
            dataIN: dataIN || undefined,
            dataFN: dataFN || undefined
        });
    };

    // Limpar filtros
    const limparFiltros = () => {
        setDataIN("");
        setDataFN("");

        carregarEstatisticas();
    };

    // Formatação de horas
    const formatarHoras = (horas: number) => {
        if (!Number.isFinite(horas)) return "0h";

        const horasInteiras = Math.floor(horas);
        const minutos = Math.round((horas - horasInteiras) * 60);

        return minutos > 0
            ? `${horasInteiras}h ${minutos}min`
            : `${horasInteiras}h`;
    };

    // Normaliza os valores numéricos e remove registros sem dados úteis.
    const reservasMensaisValidas = (estatisticas?.reservasMensais ?? [])
        .map(item => ({
            mes: item.mes,
            total: Number(item.total)
        }))
        .filter(item =>
            item.mes &&
            Number.isFinite(item.total) &&
            item.total > 0
        );

    const salasValidas = (estatisticas?.salasMaisReservadas ?? [])
        .map(item => ({
            sala: item.sala,
            total: Number(item.total)
        }))
        .filter(item =>
            item.sala &&
            Number.isFinite(item.total) &&
            item.total > 0
        )
        .sort((a, b) => b.total - a.total);

    const usuariosValidos = (estatisticas?.usuariosMaisAtivos ?? [])
        .map(item => ({
            usuario: item.usuario,
            total: Number(item.total)
        }))
        .filter(item =>
            item.usuario &&
            Number.isFinite(item.total) &&
            item.total > 0
        )
        .sort((a, b) => b.total - a.total);

    // Dados dos status
    const statusValidos = [
        {
            nome: "Status 0",
            total: Number(estatisticas?.resumo.reservasStatus0 ?? 0)
        },
        {
            nome: "Status 1",
            total: Number(estatisticas?.resumo.reservasStatus1 ?? 0)
        }
    ].filter(item =>
        Number.isFinite(item.total) &&
        item.total > 0
    );

    // Dados do gráfico mensal
    const reservasMensaisData = {
        labels: estatisticas?.reservasMensais.map((item: { mes: any; }) => item.mes) || [],
        datasets: [
            {
                label: "Reservas",
                data: estatisticas?.reservasMensais.map((item: { total: any; }) => item.total) || [],
                backgroundColor: "#3B82F6",
                borderRadius: 8,
                maxBarThickness: 45
            }
        ]
    };

    // Dados do gráfico de status
    const statusData = {
        labels: ["Status 0", "Status 1"],
        datasets: [
            {
                data: [
                    estatisticas?.resumo.reservasStatus0 || 0,
                    estatisticas?.resumo.reservasStatus1 || 0
                ],
                backgroundColor: ["#F59E0B", "#3B82F6"],
                hoverBackgroundColor: ["#D97706", "#2563EB"],
                borderWidth: 0
            }
        ]
    };

    // Dados do gráfico de salas
    const salasData = {
        labels: estatisticas?.salasMaisReservadas.map((item: { sala: any; }) => item.sala) || [],
        datasets: [
            {
                label: "Reservas",
                data: estatisticas?.salasMaisReservadas.map((item: { total: any; }) => item.total) || [],
                backgroundColor: "#10B981",
                borderRadius: 6
            }
        ]
    };

    // Dados do gráfico de usuários
    const usuariosData = {
        labels: estatisticas?.usuariosMaisAtivos.map((item: { usuario: any; }) => item.usuario) || [],
        datasets: [
            {
                label: "Reservas",
                data: estatisticas?.usuariosMaisAtivos.map((item: { total: any; }) => item.total) || [],
                backgroundColor: "#8B5CF6",
                borderRadius: 6
            }
        ]
    };

    const horizontalChartOptions = {
        ...chartOptions,
        indexAxis: "y" as const
    };

    return (
        <PanelLayout
            layoutTitle="Ace Schedules - Estatísticas"
            layoutIcon={appCalendarIcon}
        >
            <div className={styles.estatisticasContainer}>

                {/* Cabeçalho */}
                <div className={styles.estatisticasHeader}>
                    <div>
                        <h1>Painel de estatísticas</h1>
                        <p>
                            Acompanhe os indicadores e a utilização dos espaços
                            do Ace Schedules.
                        </p>
                    </div>

                    <button
                        className={styles.estatisticasRefresh}
                        onClick={() => carregarEstatisticas({
                            dataIN: dataIN || undefined,
                            dataFN: dataFN || undefined
                        })}
                        disabled={loading}
                        type="button"
                    >
                        <i className="pi pi-refresh"></i>
                        Atualizar
                    </button>
                </div>

                {/* Filtros */}
                <form
                    className={styles.estatisticasFiltros}
                    onSubmit={aplicarFiltros}
                >
                    <div className={styles.filtroCampo}>
                        <label htmlFor="dataIN">Data inicial</label>
                        <input
                            id="dataIN"
                            type="date"
                            value={dataIN}
                            onChange={(e) => setDataIN(e.target.value)}
                        />
                    </div>

                    <div className={styles.filtroCampo}>
                        <label htmlFor="dataFN">Data final</label>
                        <input
                            id="dataFN"
                            type="date"
                            value={dataFN}
                            onChange={(e) => setDataFN(e.target.value)}
                        />
                    </div>

                    <div className={styles.filtroAcoes}>
                        <button type="submit" disabled={loading}>
                            <i className="pi pi-filter"></i>
                            Filtrar
                        </button>

                        <button
                            type="button"
                            className={styles.limparFiltro}
                            onClick={limparFiltros}
                            disabled={loading || (!dataIN && !dataFN)}
                        >
                            Limpar
                        </button>
                    </div>
                </form>

                {/* Erro */}
                {error && (
                    <div className={styles.estatisticasErro}>
                        <i className="pi pi-exclamation-circle"></i>
                        {error}
                    </div>
                )}

                {/* Carregamento */}
                {loading && (
                    <div className={styles.estatisticasLoading}>
                        <i className="pi pi-spin pi-spinner"></i>
                        <span>Carregando estatísticas...</span>
                    </div>
                )}

                {/* Conteúdo */}
                {!loading && estatisticas && (
                    <>
                        {/* Indicadores */}
                        <section className={styles.estatisticasCards}>

                            <div className={styles.estatisticaCard}>
                                <div className={`${styles.cardIcon} ${styles.azul}`}>
                                    <i className="pi pi-calendar"></i>
                                </div>

                                <div>
                                    <span>Total de reservas</span>
                                    <strong>
                                        {estatisticas.resumo.totalReservas}
                                    </strong>
                                </div>
                            </div>

                            <div className={styles.estatisticaCard}>
                                <div className={`${styles.cardIcon} ${styles.verde}`}>
                                    <i className="pi pi-calendar-plus"></i>
                                </div>

                                <div>
                                    <span>Reservas futuras</span>
                                    <strong>
                                        {estatisticas.resumo.reservasFuturas}
                                    </strong>
                                </div>
                            </div>

                            <div className={styles.estatisticaCard}>
                                <div className={`${styles.cardIcon} ${styles.roxo}`}>
                                    <i className="pi pi-clock"></i>
                                </div>

                                <div>
                                    <span>Horas reservadas</span>
                                    <strong>
                                        {formatarHoras(
                                            estatisticas.resumo.horasReservadas
                                        )}
                                    </strong>
                                </div>
                            </div>

                            <div className={styles.estatisticaCard}>
                                <div className={`${styles.cardIcon} ${styles.laranja}`}>
                                    <i className="pi pi-users"></i>
                                </div>

                                <div>
                                    <span>Usuários cadastrados</span>
                                    <strong>
                                        {estatisticas.resumo.totalUsuarios}
                                    </strong>
                                </div>
                            </div>

                            <div className={styles.estatisticaCard}>
                                <div className={`${styles.cardIcon} ${styles.vermelho}`}>
                                    <i className="pi pi-building"></i>
                                </div>

                                <div>
                                    <span>Salas cadastradas</span>
                                    <strong>
                                        {estatisticas.resumo.totalSalas}
                                    </strong>
                                </div>
                            </div>

                        </section>

                        {/* Gráficos principais */}
                        <section className={styles.estatisticasGraficos}>

                            {/* Reservas mensais */}
                            <div className={styles.graficoCard}>
                                <div className={styles.graficoHeader}>
                                    <div>
                                        <h2>Reservas por mês</h2>
                                        <p>Quantidade de reservas ao longo do período.</p>
                                    </div>

                                    <i className="pi pi-chart-bar"></i>
                                </div>

                                {reservasMensaisValidas.length >= 2 ? (
                                    <div className={styles.graficoArea}>
                                        <Chart
                                            type="bar"
                                            data={reservasMensaisData}
                                            options={chartOptions}
                                        />
                                    </div>
                                ) : reservasMensaisValidas.length === 1 ? (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-calendar"></i>
                                        <h3>Dados de um único mês</h3>
                                        <p>
                                            Foram registradas{" "}
                                            <strong>{reservasMensaisValidas[0].total}</strong>{" "}
                                            reservas em {reservasMensaisValidas[0].mes}.
                                        </p>
                                        <span>É necessário haver mais meses com registros para exibir a evolução.</span>
                                    </div>
                                ) : (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-chart-bar"></i>
                                        <h3>Sem dados suficientes</h3>
                                        <p>Nenhuma reserva encontrada no período selecionado.</p>
                                    </div>
                                )}
                            </div>

                            {/* Status */}
                            <div className={styles.graficoCard}>
                                <div className={styles.graficoHeader}>
                                    <div>
                                        <h2>Reservas por status</h2>
                                        <p>Distribuição dos registros por status.</p>
                                    </div>

                                    <i className="pi pi-chart-pie"></i>
                                </div>

                                {statusValidos.length >= 2 ? (
                                    <div className={styles.graficoArea}>
                                        <Chart
                                            type="doughnut"
                                            data={statusData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                cutout: "65%",
                                                plugins: {
                                                    legend: {
                                                        position: "bottom",
                                                        labels: {
                                                            usePointStyle: true,
                                                            color: getComputedStyle(document.documentElement)
                                                                .getPropertyValue("--text-color")
                                                        }
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                ) : statusValidos.length === 1 ? (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-chart-pie"></i>
                                        <h3>Um único status registrado</h3>
                                        <p>
                                            {statusValidos[0].nome}:{" "}
                                            <strong>{statusValidos[0].total}</strong>{" "}
                                            reservas.
                                        </p>
                                        <span>Não há registros em outro status para comparação.</span>
                                    </div>
                                ) : (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-chart-pie"></i>
                                        <h3>Sem dados disponíveis</h3>
                                        <p>Não existem reservas para apresentar.</p>
                                    </div>
                                )}
                            </div>

                        </section>

                        {/* Rankings */}
                        <section className={styles.estatisticasGraficos}>

                            {/* Salas */}
                            <div className={styles.graficoCard}>
                                <div className={styles.graficoHeader}>
                                    <div>
                                        <h2>Salas mais reservadas</h2>
                                        <p>Espaços com maior número de reservas.</p>
                                    </div>

                                    <i className="pi pi-building"></i>
                                </div>

                                {salasValidas.length >= 2 ? (
                                    <div className={`${styles.graficoArea} ${styles.graficoRanking}`}>
                                        <Chart
                                            type="bar"
                                            data={salasData}
                                            options={horizontalChartOptions}
                                        />
                                    </div>
                                ) : salasValidas.length === 1 ? (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-building"></i>
                                        <h3>{salasValidas[0].sala}</h3>
                                        <p>
                                            <strong>{salasValidas[0].total}</strong>{" "}
                                            reservas registradas.
                                        </p>
                                        <span>Não há outras salas com reservas para comparação.</span>
                                    </div>
                                ) : (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-building"></i>
                                        <h3>Nenhuma sala com reservas</h3>
                                        <p>Não existem registros para apresentar no ranking.</p>
                                    </div>
                                )}
                            </div>

                            {/* Usuários */}
                            <div className={styles.graficoCard}>
                                <div className={styles.graficoHeader}>
                                    <div>
                                        <h2>Usuários mais ativos</h2>
                                        <p>Usuários com maior número de reservas.</p>
                                    </div>

                                    <i className="pi pi-users"></i>
                                </div>

                                {usuariosValidos.length >= 2 ? (
                                    <div className={`${styles.graficoArea} ${styles.graficoRanking}`}>
                                        <Chart
                                            type="bar"
                                            data={usuariosData}
                                            options={horizontalChartOptions}
                                        />
                                    </div>
                                ) : usuariosValidos.length === 1 ? (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-user"></i>
                                        <h3>{usuariosValidos[0].usuario}</h3>
                                        <p>
                                            <strong>{usuariosValidos[0].total}</strong>{" "}
                                            reservas realizadas.
                                        </p>
                                        <span>Não há outros usuários com reservas para comparação.</span>
                                    </div>
                                ) : (
                                    <div className={styles.graficoVazio}>
                                        <i className="pi pi-users"></i>
                                        <h3>Nenhum usuário ativo</h3>
                                        <p>Não existem reservas vinculadas a usuários no período.</p>
                                    </div>
                                )}
                            </div>

                        </section>
                    </>
                )}

                {/* Nenhum dado */}
                {!loading && !estatisticas && !error && (
                    <div className={styles.estatisticasVazio}>
                        <i className="pi pi-chart-line"></i>
                        <h2>Nenhuma estatística disponível</h2>
                        <p>Não existem dados para apresentar.</p>
                    </div>
                )}

            </div>
        </PanelLayout>
    );
};
