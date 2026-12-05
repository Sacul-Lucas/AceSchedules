import { useEffect, useState } from "react";

import {
    Historyinput,
    LoadHistoryAction,
} from "../../Core/Actions/CarregarHistorico";

import {
    startOfMonth,
    endOfMonth,
    isWithinInterval,
    addHours,
} from "date-fns";

import { PanelLayout } from "../../Core/Components/Layout/PanelLayout";
import { formatDateForMySQL } from "../../Core/Lib/Utils/DateUtils";
import { API_BASE_URL } from "../../Config";
import { ptBR } from "date-fns/locale";

import DatePicker from "react-datepicker";

import appCalendarIcon from "../../assets/icons/calendar-alt-solid.svg";

import historicoStyles from "../../Core/Css/Owned/Historico.module.css";

export const Historico = () => {
    const [reservasPendentes, setReservasPendentes] = useState<any[]>([]);
    const [reservasAprovadas, setReservasAprovadas] = useState<any[]>([]);
    const [salas, setSalas] = useState<any[]>([]);

    const [filterSalaAlocada, setFilterSalaAlocada] = useState<string>("");
    const [FilterDataInicio, setFilterDataInicio] = useState<Date | null>(null);
    const [FilterDataFim, setFilterDataFim] = useState<Date | null>(null);

    const [
        filterSalaAlocadaAprovada,
        setFilterSalaAlocadaAprovada,
    ] = useState<string>("");

    const [
        FilterDataInicioAprovada,
        setFilterDataInicioAprovada,
    ] = useState<Date | null>(null);

    const [
        FilterDataFimAprovada,
        setFilterDataFimAprovada,
    ] = useState<Date | null>(null);

    const [totalreservasPendentes, setTotalreservasPendentes] = useState(0);
    const [totalreservasAprovadas, setTotalreservasAprovadas] = useState(0);

    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);

    const [startDateAprov, setStartDateAprov] = useState<Date | null>(null);
    const [endDateAprov, setEndDateAprov] = useState<Date | null>(null);

    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

    const isDateWithinMonth = (date: Date) => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);

        return isWithinInterval(date, {
            start: monthStart,
            end: monthEnd,
        });
    };

    const handleMonthChange = (date: Date) => {
        setCurrentMonth(date);
    };

    const formatMonthWithCapital = (month: string) => {
        return month.charAt(0).toUpperCase() + month.slice(1);
    };


    // =========================================
    // DATAS - RESERVAS PENDENTES
    // =========================================

    const handleStartDateChange = (date: Date | null) => {
        if (date) {
            setStartDate(date);
            setEndDate(null);

            setFilterDataInicio(date);
            setFilterDataFim(null);
        }
    };

    const handleEndDateChange = (date: Date | null) => {
        if (date) {
            setEndDate(date);
            setFilterDataFim(date);
        }
    };

    // =========================================
    // DATAS - RESERVAS APROVADAS
    // =========================================

    const handleStartDateChangeAprov = (date: Date | null) => {
        if (date) {
            setStartDateAprov(date);
            setEndDateAprov(null);

            setFilterDataInicioAprovada(date);
            setFilterDataFimAprovada(null);
        }
    };

    const handleEndDateChangeAprov = (date: Date | null) => {
        if (date) {
            setEndDateAprov(date);
            setFilterDataFimAprovada(date);
        }
    };

    // =========================================
    // CARREGAMENTO DE SALAS
    // =========================================

    const loadSalas = async () => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Salas`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data = await response.json();
                setSalas(data.salas || []);
            } else {
                console.error(
                    "Erro ao carregar salas:",
                    response.statusText
                );
            }
        } catch (error) {
            console.error("Erro ao carregar salas:", error);
        }
    };

    // =========================================
    // CARREGAMENTO - RESERVAS PENDENTES
    // =========================================

    const loadReservasPendentes = async () => {
        try {
            const input: Historyinput = {
                filterSalaAlocada: filterSalaAlocada,
                FilterDataInicio: formatDateForMySQL(FilterDataInicio!),
                FilterDataFim: formatDateForMySQL(FilterDataFim!),
                status: false,
            };

            console.log("Input para reservas pendentes:", input);

            const result = await LoadHistoryAction.execute(input);

            console.log(
                "Resultado da API de reservas pendentes:",
                result
            );

            if (result.status === "SUCCESS") {
                setReservasPendentes(result.data.reservas || []);
                setTotalreservasPendentes(result.data.total || 0);
            } else {
                console.error(
                    "Erro ao carregar reservas pendentes:",
                    result.data
                );
            }
        } catch (error) {
            console.error("Erro ao carregar reservas pendentes:", error);
        }
    };

    // =========================================
    // CARREGAMENTO - RESERVAS APROVADAS
    // =========================================

    const loadReservasAprovadas = async () => {
        try {
            const input: Historyinput = {
                filterSalaAlocada: filterSalaAlocadaAprovada,
                FilterDataInicio: formatDateForMySQL(
                    FilterDataInicioAprovada!
                ),
                FilterDataFim: formatDateForMySQL(
                    FilterDataFimAprovada!
                ),
                status: true,
            };

            console.log("Input para reservas aprovadas:", input);

            const result = await LoadHistoryAction.execute(input);

            console.log(
                "Resultado da API de reservas aprovadas:",
                result
            );

            if (result.status === "SUCCESS") {
                setReservasAprovadas(result.data.reservas || []);
                setTotalreservasAprovadas(result.data.total || 0);
            } else {
                console.error(
                    "Erro ao carregar reservas aprovadas:",
                    result.data
                );
            }
        } catch (error) {
            console.error("Erro ao carregar reservas aprovadas:", error);
        }
    };

    // =========================================
    // LINHAS DAS TABELAS
    // =========================================

    const renderTableRows = (reservas: any[]) => {
        if (reservas.length === 0) {
            return (
                <tr>
                    <td
                        colSpan={4}
                        className={historicoStyles["historico-empty"]}
                    >
                        Nenhuma reserva encontrada.
                    </td>
                </tr>
            );
        }

        return reservas.map((reserva, index) => (
            <tr key={reserva.id ?? index}>
                <td className={historicoStyles["historico-id-cell"]}>
                    {reserva.id}
                </td>

                <td>{reserva.dataAgendamentoInicial}</td>

                <td>{reserva.dataAgendamentoFinal}</td>

                <td>{reserva.sala_nome}</td>
            </tr>
        ));
    };

    // =========================================
    // CARREGAMENTO INICIAL E FILTROS
    // =========================================

    useEffect(() => {
        loadReservasPendentes();
        loadReservasAprovadas();
        loadSalas();
    }, [
        filterSalaAlocada,
        FilterDataInicio,
        FilterDataFim,
        filterSalaAlocadaAprovada,
        FilterDataInicioAprovada,
        FilterDataFimAprovada,
    ]);

    return (
        <PanelLayout
            layoutTitle="Ace Schedules - Histórico"
            layoutIcon={appCalendarIcon}
        >
            <div className={historicoStyles["historico-page"]}>
                <div className={historicoStyles["historico-page-container"]}>

                    {/* =====================================
                        RESERVAS PENDENTES
                    ====================================== */}

                    <section className={historicoStyles["historico-card"]}>
                        <div className={historicoStyles["historico-card-header"]}>
                            <div className={historicoStyles["historico-card-title-wrapper"]}>
                                <h4 className={historicoStyles["historico-card-title"]}>
                                    Agendamentos pendentes

                                    <span className={historicoStyles["historico-total"]}>
                                        {totalreservasPendentes}
                                    </span>
                                </h4>
                            </div>

                            <div className={historicoStyles["historico-filters"]}>

                                <div className={historicoStyles["historico-filter-field"]}>
                                    <label htmlFor="filter_data_inicio">
                                        Data e hora de início:
                                    </label>

                                    <DatePicker
                                        id="filter_data_inicio"
                                        selected={startDate}
                                        onChange={handleStartDateChange}
                                        showTimeSelect
                                        timeFormat="p"
                                        timeIntervals={15}
                                        timeCaption="Horário"
                                        dateFormat="Pp"
                                        locale={ptBR}
                                        placeholderText="Data de início"
                                        className={historicoStyles["historico-datepicker"]}
                                        calendarClassName={historicoStyles["historico-calendar"]}
                                        popperClassName={historicoStyles["historico-datepicker-popper"]}
                                        filterDate={isDateWithinMonth}
                                        onMonthChange={handleMonthChange}
                                        renderCustomHeader={({
                                            date,
                                            decreaseMonth,
                                            increaseMonth,
                                        }) => (
                                            <div className="d-flex align-items-center justify-content-between px-2">
                                                <button
                                                    type="button"
                                                    onClick={decreaseMonth}
                                                    aria-label="Mês anterior"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ‹
                                                </button>

                                                <h2 className="react-datepicker__current-month mb-0">
                                                    {formatMonthWithCapital(
                                                        date.toLocaleString("pt-BR", {
                                                            month: "long",
                                                        })
                                                    )}{" "}
                                                    {date.getFullYear()}
                                                </h2>

                                                <button
                                                    type="button"
                                                    onClick={increaseMonth}
                                                    aria-label="Próximo mês"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ›
                                                </button>
                                            </div>
                                        )}
                                    />
                                </div>

                                <div className={historicoStyles["historico-filter-field"]}>
                                    <label htmlFor="filter_data_fim">
                                        Data e hora de término:
                                    </label>

                                    <DatePicker
                                        id="filter_data_fim"
                                        selected={endDate}
                                        onChange={handleEndDateChange}
                                        showTimeSelect
                                        timeFormat="p"
                                        timeIntervals={15}
                                        timeCaption="Horário"
                                        dateFormat="Pp"
                                        locale={ptBR}
                                        placeholderText="Data de fim"
                                        className={historicoStyles["historico-datepicker"]}
                                        calendarClassName={historicoStyles["historico-calendar"]}
                                        popperClassName={historicoStyles["historico-datepicker-popper"]}
                                        filterDate={isDateWithinMonth}
                                        onMonthChange={handleMonthChange}
                                        minDate={startDate || undefined}
                                        minTime={
                                            startDate
                                                ? addHours(startDate, 1)
                                                : undefined
                                        }
                                        maxTime={
                                            startDate
                                                ? endOfMonth(startDate)
                                                : undefined
                                        }
                                        renderCustomHeader={({
                                            date,
                                            decreaseMonth,
                                            increaseMonth,
                                        }) => (
                                            <div className="d-flex align-items-center justify-content-between px-2">
                                                <button
                                                    type="button"
                                                    onClick={decreaseMonth}
                                                    aria-label="Mês anterior"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ‹
                                                </button>

                                                <h2 className="react-datepicker__current-month mb-0">
                                                    {formatMonthWithCapital(
                                                        date.toLocaleString("pt-BR", {
                                                            month: "long",
                                                        })
                                                    )}{" "}
                                                    {date.getFullYear()}
                                                </h2>

                                                <button
                                                    type="button"
                                                    onClick={increaseMonth}
                                                    aria-label="Próximo mês"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ›
                                                </button>
                                            </div>
                                        )}
                                    />
                                </div>

                                <div className={historicoStyles["historico-filter-field"]}>
                                    <label htmlFor="filter_sala">
                                        Sala alocada:
                                    </label>

                                    <select
                                        className={historicoStyles["historico-select"]}
                                        id="filter_sala"
                                        name="filter_sala"
                                        onChange={(e) =>
                                            setFilterSalaAlocada(e.target.value)
                                        }
                                        value={filterSalaAlocada}
                                        required
                                    >
                                        <option value="">
                                            -- Todas as salas --
                                        </option>

                                        {salas.map((sala) => (
                                            <option
                                                key={sala.id}
                                                value={sala.id}
                                            >
                                                {sala.nome}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className={historicoStyles["historico-card-body"]}>
                            <div className={historicoStyles["historico-table-wrapper"]}>
                                <table
                                    className={historicoStyles["historico-table"]}
                                    id="reservas"
                                >
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>
                                                Data e hora de início da reserva
                                            </th>
                                            <th>
                                                Data e hora do final da reserva
                                            </th>
                                            <th>Sala alocada</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {renderTableRows(reservasPendentes)}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                    {/* =====================================
                        RESERVAS APROVADAS
                    ====================================== */}

                    <section className={historicoStyles["historico-card"]}>
                        <div className={historicoStyles["historico-card-header"]}>
                            <div className={historicoStyles["historico-card-title-wrapper"]}>
                                <h4 className={historicoStyles["historico-card-title"]}>
                                    Agendamentos aprovados

                                    <span className={historicoStyles["historico-total"]}>
                                        {totalreservasAprovadas}
                                    </span>
                                </h4>
                            </div>

                            <div className={historicoStyles["historico-filters"]}>

                                <div className={historicoStyles["historico-filter-field"]}>
                                    <label htmlFor="filter_data_inicio_aprov">
                                        Data e hora de início:
                                    </label>

                                    <DatePicker
                                        id="filter_data_inicio_aprov"
                                        selected={startDateAprov}
                                        onChange={handleStartDateChangeAprov}
                                        showTimeSelect
                                        timeFormat="p"
                                        timeIntervals={15}
                                        timeCaption="Horário"
                                        dateFormat="Pp"
                                        locale={ptBR}
                                        placeholderText="Data de início"
                                        className={historicoStyles["historico-datepicker"]}
                                        calendarClassName={historicoStyles["historico-calendar"]}
                                        popperClassName={historicoStyles["historico-datepicker-popper"]}
                                        filterDate={isDateWithinMonth}
                                        onMonthChange={handleMonthChange}
                                        renderCustomHeader={({
                                            date,
                                            decreaseMonth,
                                            increaseMonth,
                                        }) => (
                                            <div className="d-flex align-items-center justify-content-between px-2">
                                                <button
                                                    type="button"
                                                    onClick={decreaseMonth}
                                                    aria-label="Mês anterior"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ‹
                                                </button>

                                                <h2 className="react-datepicker__current-month mb-0">
                                                    {formatMonthWithCapital(
                                                        date.toLocaleString("pt-BR", {
                                                            month: "long",
                                                        })
                                                    )}{" "}
                                                    {date.getFullYear()}
                                                </h2>

                                                <button
                                                    type="button"
                                                    onClick={increaseMonth}
                                                    aria-label="Próximo mês"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ›
                                                </button>
                                            </div>
                                        )}
                                    />
                                </div>

                                <div className={historicoStyles["historico-filter-field"]}>
                                    <label htmlFor="filter_data_fim_aprov">
                                        Data e hora de término:
                                    </label>

                                    <DatePicker
                                        id="filter_data_fim_aprov"
                                        selected={endDateAprov}
                                        onChange={handleEndDateChangeAprov}
                                        showTimeSelect
                                        timeFormat="p"
                                        timeIntervals={15}
                                        timeCaption="Horário"
                                        dateFormat="Pp"
                                        locale={ptBR}
                                        placeholderText="Data de fim"
                                        className={historicoStyles["historico-datepicker"]}
                                        calendarClassName={historicoStyles["historico-calendar"]}
                                        popperClassName={historicoStyles["historico-datepicker-popper"]}
                                        filterDate={isDateWithinMonth}
                                        onMonthChange={handleMonthChange}
                                        minDate={startDateAprov || undefined}
                                        minTime={
                                            startDateAprov
                                                ? addHours(startDateAprov, 1)
                                                : undefined
                                        }
                                        maxTime={
                                            startDateAprov
                                                ? endOfMonth(startDateAprov)
                                                : undefined
                                        }
                                        renderCustomHeader={({
                                            date,
                                            decreaseMonth,
                                            increaseMonth,
                                        }) => (
                                            <div className="d-flex align-items-center justify-content-between px-2">
                                                <button
                                                    type="button"
                                                    onClick={decreaseMonth}
                                                    aria-label="Mês anterior"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ‹
                                                </button>

                                                <h2 className="react-datepicker__current-month mb-0">
                                                    {formatMonthWithCapital(
                                                        date.toLocaleString("pt-BR", {
                                                            month: "long",
                                                        })
                                                    )}{" "}
                                                    {date.getFullYear()}
                                                </h2>

                                                <button
                                                    type="button"
                                                    onClick={increaseMonth}
                                                    aria-label="Próximo mês"
                                                    className="btn btn-sm btn-light"
                                                >
                                                    ›
                                                </button>
                                            </div>
                                        )}
                                    />
                                </div>

                                <div className={historicoStyles["historico-filter-field"]}>
                                    <label htmlFor="sala_aprov">
                                        Sala alocada:
                                    </label>

                                    <select
                                        className={historicoStyles["historico-select"]}
                                        id="sala_aprov"
                                        name="sala_aprov"
                                        onChange={(e) =>
                                            setFilterSalaAlocadaAprovada(
                                                e.target.value
                                            )
                                        }
                                        value={filterSalaAlocadaAprovada}
                                        required
                                    >
                                        <option value="">
                                            -- Todas as salas --
                                        </option>

                                        {salas.map((sala) => (
                                            <option
                                                key={sala.id}
                                                value={sala.id}
                                            >
                                                {sala.nome}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className={historicoStyles["historico-card-body"]}>
                            <div className={historicoStyles["historico-table-wrapper"]}>
                                <table
                                    className={historicoStyles["historico-table"]}
                                    id="reservas_aprov"
                                >
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>
                                                Data e hora de início da reserva
                                            </th>
                                            <th>
                                                Data e hora do final da reserva
                                            </th>
                                            <th>Sala alocada</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {renderTableRows(reservasAprovadas)}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                </div>
            </div>
        </PanelLayout>
    );
};