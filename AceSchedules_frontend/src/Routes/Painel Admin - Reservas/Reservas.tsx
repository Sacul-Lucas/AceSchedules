import React, { useEffect, useRef, useState } from "react";

import {
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  addHours,
} from "date-fns";

import { AdminPopups } from "../../Core/Components/Pop-ups/AdminPopups";
import { AdminLayout } from "../../Core/Components/Layout/AdminLayout";
import { formatDateForMySQL } from "../../Core/Lib/Utils/DateUtils";
import { API_BASE_URL } from "../../Config";

import { Toast } from "primereact/toast";
import { ptBR } from "date-fns/locale";

import adminStyles from "../../Core/Css/Owned/AdminRoom.module.css";
import reservasStyles from "../../Core/Css/Owned/Reservas.module.css";

import DatePicker from "react-datepicker";

import "bootstrap/dist/css/bootstrap.min.css";

export const Reservas: React.FC = () => {
  const [reservasPendentes, setReservasPendentes] = useState<any[]>([]);
  const [reservasAprovadas, setReservasAprovadas] = useState<any[]>([]);
  const [reservasConcluidas, setReservasConcluidas] = useState<any[]>([]);

  const [showConcluidas, setShowConcluidas] = useState(false);

  const [salas, setSalas] = useState<any[]>([]);

  // Filtros de reservas pendentes
  const [filterSalaAlocada, setFilterSalaAlocada] = useState<string>("");
  const [FilterDataInicio, setFilterDataInicio] = useState<Date | null>();
  const [FilterDataFim, setFilterDataFim] = useState<Date | null>();
  const [filterAlocador, setFilterAlocador] = useState<string>("");

  // Filtros de reservas aprovadas
  const [filterSalaAlocadaAprovada, setFilterSalaAlocadaAprovada] =
    useState<string>("");

  const [FilterDataInicioAprovada, setFilterDataInicioAprovada] =
    useState<Date | null>();

  const [FilterDataFimAprovada, setFilterDataFimAprovada] =
    useState<Date | null>();

  const [filterAlocadorAprovada, setFilterAlocadorAprovada] =
    useState<string>("");

  // Filtros de reservas concluídas
  const [filterSalaAlocadaConcluida, setFilterSalaAlocadaConcluida] =
    useState<string>("");

  const [FilterDataInicioConcluida, setFilterDataInicioConcluida] =
    useState<Date | null>();

  const [FilterDataFimConcluida, setFilterDataFimConcluida] =
    useState<Date | null>();

  const [filterAlocadorConcluida, setFilterAlocadorConcluida] =
    useState<string>("");

  // Totais
  const [totalreservasPendentes, setTotalreservasPendentes] = useState(0);
  const [totalreservasAprovadas, setTotalreservasAprovadas] = useState(0);
  const [totalreservasConcluidas, setTotalreservasConcluidas] = useState(0);

  // Controle dos modais
  const [show, setShow] = useState(false);
  const [selectedReserva, setselectedReserva] = useState<any>(null);

  const [viewMode, setViewMode] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [salaAlocada, setSalaAlocada] = useState("");
  const [idSalaAlocada, setIdSalaAlocada] = useState(0);

  // Datas dos filtros
  const [startDate, setStartDate] = useState<Date | null>();
  const [endDate, setEndDate] = useState<Date | null>();

  const [startDateAprov, setStartDateAprov] = useState<Date | null>();
  const [endDateAprov, setEndDateAprov] = useState<Date | null>();

  const [startDateConc, setStartDateConc] = useState<Date | null>();
  const [endDateConc, setEndDateConc] = useState<Date | null>();

  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  const toast = useRef<Toast>(null);

  const toastOptions = {
    life: 2000,
    closable: false,
  };

  // --------------------------------------------------
  // CONTROLE DE DATAS
  // --------------------------------------------------

  const isDateWithinMonth = (date: Date) => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    return isWithinInterval(date, {
      start: monthStart,
      end: monthEnd,
    });
  };

  const formatMonthWithCapital = (month: string) => {
    return month.charAt(0).toUpperCase() + month.slice(1);
  };

  const handleMonthChange = (date: Date) => {
    setCurrentMonth(date);
  };

  const handleStartDateChange = (date: Date | null) => {
    if (date) {
      setStartDate(date);
      setEndDate(null);
      setFilterDataInicio(date);
    }
  };

  const handleEndDateChange = (date: Date | null) => {
    if (date) {
      setEndDate(date);
      setFilterDataFim(date);
    }
  };

  const handleStartDateChangeAprov = (date: Date | null) => {
    if (date) {
      setStartDateAprov(date);
      setEndDateAprov(null);
      setFilterDataInicioAprovada(date);
    }
  };

  const handleEndDateChangeAprov = (date: Date | null) => {
    if (date) {
      setEndDateAprov(date);
      setFilterDataFimAprovada(date);
    }
  };

  const handleStartDateChangeConc = (date: Date | null) => {
    if (date) {
      setStartDateConc(date);
      setEndDateConc(null);
      setFilterDataInicioConcluida(date);
    }
  };

  const handleEndDateChangeConc = (date: Date | null) => {
    if (date) {
      setEndDateConc(date);
      setFilterDataFimConcluida(date);
    }
  };

  const handleClose = () => setShow(false);

  // --------------------------------------------------
  // CARREGAMENTO DE SALAS
  // --------------------------------------------------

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
        console.error("Erro ao carregar salas:", response.statusText);
      }
    } catch (error) {
      console.error("Erro ao carregar salas:", error);
    }
  };

  // --------------------------------------------------
  // CARREGAMENTO DE RESERVAS
  // --------------------------------------------------

  const loadReservasPendentes = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/adminPaths/Reservas/?status=0&sala=${encodeURIComponent(
          filterSalaAlocada
        )}&data=${encodeURIComponent(
          formatDateForMySQL(FilterDataInicio!)
        )}&hora=${encodeURIComponent(
          formatDateForMySQL(FilterDataFim!)
        )}&nome=${encodeURIComponent(filterAlocador)}`,
        {
          credentials: "include",
        }
      );

      if (response.ok) {
        const data = await response.json();

        setReservasPendentes(data.reservas || []);
        setTotalreservasPendentes(data.total || 0);
      } else {
        console.error(
          "Erro ao carregar reservas pendentes:",
          response.statusText
        );
      }
    } catch (error) {
      console.error("Erro ao carregar reservas pendentes:", error);
    }
  };

  const loadReservasAprovadas = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/adminPaths/Reservas/?status=1&sala=${encodeURIComponent(
          filterSalaAlocadaAprovada
        )}&data=${encodeURIComponent(
          formatDateForMySQL(FilterDataInicioAprovada!)
        )}&hora=${encodeURIComponent(
          formatDateForMySQL(FilterDataFimAprovada!)
        )}&nome=${encodeURIComponent(filterAlocadorAprovada)}`,
        {
          credentials: "include",
        }
      );

      if (response.ok) {
        const data = await response.json();

        setReservasAprovadas(data.reservas || []);
        setTotalreservasAprovadas(data.total || 0);
      } else {
        console.error(
          "Erro ao carregar reservas aprovadas:",
          response.statusText
        );
      }
    } catch (error) {
      console.error("Erro ao carregar reservas aprovadas:", error);
    }
  };

  const loadReservasConcluidas = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/adminPaths/Reservas/?status=2&sala=${encodeURIComponent(
          filterSalaAlocadaConcluida
        )}&data=${encodeURIComponent(
          formatDateForMySQL(FilterDataInicioConcluida!)
        )}&hora=${encodeURIComponent(
          formatDateForMySQL(FilterDataFimConcluida!)
        )}&nome=${encodeURIComponent(filterAlocadorConcluida)}`,
        {
          credentials: "include",
        }
      );

      if (response.ok) {
        const data = await response.json();

        setReservasConcluidas(data.reservas || []);
        setTotalreservasConcluidas(data.total || 0);
      } else {
        console.error(
          "Erro ao carregar reservas concluídas:",
          response.statusText
        );
      }
    } catch (error) {
      console.error("Erro ao carregar reservas concluídas:", error);
    }
  };

  // --------------------------------------------------
  // CONTROLE DAS RESERVAS CONCLUÍDAS
  // --------------------------------------------------

  const handleShowConcluidas = async () => {
    setShowConcluidas((prev) => !prev);

    if (!showConcluidas) {
      loadReservasConcluidas();
    }
  };

  // --------------------------------------------------
  // ADICIONAR RESERVA
  // --------------------------------------------------

  const handleAdd = async () => {
    setViewMode(false);
    setEditMode(false);
    setselectedReserva(null);
    setShow(true);
  };

  // --------------------------------------------------
  // APROVAR RESERVA
  // --------------------------------------------------

  const handleApprove = async (id: number) => {
    const formData = {
      id,
      statusOnly: true,
      newStatus: 1,
    };

    try {
      const endpoint = `${API_BASE_URL}/adminPaths/Reservas/Editar`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
        credentials: "include",
      });

      const result = await response.json();

      if (result.success) {
        alert(result.message);

        loadReservasPendentes();
        loadReservasAprovadas();
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Erro ao aprovar reserva:", error);
    }
  };

  // --------------------------------------------------
  // VISUALIZAR RESERVA
  // --------------------------------------------------

  const handleView = async (id: number) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/adminPaths/Reservas/Visualizar/${id}`,
        {
          method: "GET",
          headers: {
            "Cache-Control": "no-cache",
          },
          credentials: "include",
        }
      );

      if (response.ok) {
        const data = await response.json();

        if (data.success) {
          const adjustedData = {
            id: data.data.id,
            data: data.data.data,
            hora: data.data.hora,
            idSalaAlocada: data.data.salaId,
            salaAlocada: data.data.salaAlocada,
            locador: data.data.locador,
            emailLocador: data.data.emailLocador,
            contatoLocador: data.data.contatoLocador,
            cnpjLocador: data.data.cnpjLocador,
            status: data.data.status,
          };

          setselectedReserva(adjustedData);
          setViewMode(true);
          setEditMode(false);
          setShow(true);
        } else {
          alert(data.message);
        }
      } else {
        console.error(
          "Erro ao carregar dados da reserva:",
          response.statusText
        );
      }
    } catch (error) {
      console.error("Erro ao buscar a reserva:", error);
    }
  };

  // --------------------------------------------------
  // EDITAR RESERVA
  // --------------------------------------------------

  const handleEdit = async (id: number) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/adminPaths/Reservas/Visualizar/${id}`,
        {
          method: "GET",
          headers: {
            "Cache-Control": "no-cache",
          },
          credentials: "include",
        }
      );

      if (response.ok) {
        const data = await response.json();

        if (data.success) {
          const adjustedData = {
            id: data.data.id,
            data: data.data.data,
            hora: data.data.hora,
            idSalaAlocada: data.data.SalaId,
            salaAlocada: data.data.salaAlocada,
            locador: data.data.locador,
            emailLocador: data.data.emailLocador,
            contatoLocador: data.data.contatoLocador,
            cnpjLocador: data.data.cnpjLocador,
            status: data.data.status,
          };

          setSalaAlocada(adjustedData.salaAlocada);
          setIdSalaAlocada(adjustedData.idSalaAlocada);

          setselectedReserva(adjustedData);
          setViewMode(false);
          setEditMode(true);
          setShow(true);
        } else {
          alert(data.message);
        }
      } else {
        console.error(
          "Erro ao carregar dados da reserva:",
          response.statusText
        );
      }
    } catch (error) {
      console.error("Erro ao buscar a reserva:", error);
    }
  };

  // --------------------------------------------------
  // SALVAR RESERVA
  // --------------------------------------------------

  const actionSave = async (formData: any) => {
    try {
      const endpoint =
        editMode === true
          ? `${API_BASE_URL}/adminPaths/Reservas/Editar`
          : `${API_BASE_URL}/adminPaths/Reservas/Criar`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
        credentials: "include",
      });

      const result = await response.json();

      if (result.success) {
        alert(result.message);

        loadReservasPendentes();
        loadReservasAprovadas();

        handleClose();
        setselectedReserva(null);
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Erro ao salvar reserva:", error);
    }
  };

  // --------------------------------------------------
  // EXCLUIR RESERVA
  // --------------------------------------------------

  const actionDelete = async (id: number) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/adminPaths/Reservas/Deletar`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
          credentials: "include",
        }
      );

      const result = await response.json();

      if (result.success) {
        toast.current?.show({
          severity: "success",
          summary: "Pronto!",
          detail: result.message,
          ...toastOptions,
        });

        loadReservasPendentes();
        loadReservasAprovadas();
      } else {
        toast.current?.show({
          severity: "error",
          summary: "Erro",
          detail: result.message,
          ...toastOptions,
        });
      }
    } catch (error) {
      console.error("Erro ao deletar sala:", error);

      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail:
          "Não foi possível deletar a reserva no momento. Tente novamente mais tarde.",
        ...toastOptions,
      });
    }
  };

  // --------------------------------------------------
  // RENDERIZAÇÃO DAS LINHAS DAS TABELAS
  // --------------------------------------------------

  const renderTableRows = (
    reservas: any[],
    tableType: "pendentes" | "aprovados" | "concluidas"
  ) => {
    if (reservas.length === 0) {
      return (
        <tr>
          <td colSpan={tableType === "concluidas" ? 5 : 6}>
            Nenhuma reserva encontrada.
          </td>
        </tr>
      );
    }

    return reservas.map((reserva, index) => (
      <tr key={index}>
        <td>{reserva.id}</td>
        <td>{reserva.dataAgendamentoInicial}</td>
        <td>{reserva.dataAgendamentoFinal}</td>
        <td>{reserva.sala_nome}</td>
        <td>{reserva.usuario}</td>

        {tableType !== "concluidas" && (
          <td className="fit-contents">
            <div className={reservasStyles["reservas-row-actions"]}>
              <button
                type="button"
                data-id={reserva.id}
                className="viewBtn btn btn-info btn-sm text-white"
                onClick={() => handleView(reserva.id)}
              >
                Visualizar
              </button>

              {tableType === "pendentes" && (
                <>
                  <button
                    type="button"
                    data-id={reserva.id}
                    className="editBtn btn btn-success btn-sm"
                    onClick={() => handleApprove(reserva.id)}
                  >
                    Aprovar
                  </button>

                  <button
                    type="button"
                    data-id={reserva.id}
                    className="rejectBtn btn btn-danger btn-sm"
                    onClick={() => actionDelete(reserva.id)}
                  >
                    Rejeitar
                  </button>
                </>
              )}

              {tableType === "aprovados" && (
                <>
                  <button
                    type="button"
                    data-id={reserva.id}
                    className="editBtn btn btn-success btn-sm"
                    onClick={() => handleEdit(reserva.id)}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    data-id={reserva.id}
                    className="deleteBtn btn btn-danger btn-sm"
                    onClick={() => actionDelete(reserva.id)}
                  >
                    Cancelar
                  </button>
                </>
              )}
            </div>
          </td>
        )}
      </tr>
    ));
  };

  // --------------------------------------------------
  // CARREGAMENTO INICIAL E ATUALIZAÇÃO DOS FILTROS
  // --------------------------------------------------

  useEffect(() => {
    loadReservasPendentes();
    loadReservasAprovadas();
    loadReservasConcluidas();
    loadSalas();
  }, [
    filterSalaAlocada,
    FilterDataInicio,
    FilterDataFim,
    filterAlocador,
    filterSalaAlocadaAprovada,
    FilterDataInicioAprovada,
    FilterDataFimAprovada,
    filterAlocadorAprovada,
    filterSalaAlocadaConcluida,
    FilterDataInicioConcluida,
    FilterDataFimConcluida,
    filterAlocadorConcluida,
  ]);

  // --------------------------------------------------
  // COMPONENTE
  // --------------------------------------------------

  return (
    <AdminLayout>
      <AdminPopups
        idModal={
          editMode
            ? "Editmodal"
            : viewMode
              ? "Viewmodal"
              : "Addmodal"
        }
        formLabel={
          editMode
            ? "Editar reserva"
            : viewMode
              ? "Visualizar reserva"
              : "Criar reserva"
        }
        show={show}
        handleClose={handleClose}
        selectedReserva={selectedReserva}
        selectedUser={null}
        onSave={actionSave}
        setSalaAlocada={setSalaAlocada}
        salaAlocada={salaAlocada}
        setIdSalaAlocada={setIdSalaAlocada}
        idSalaAlocada={idSalaAlocada}
      />

      <div
        className={`relative flex flex-col flex-auto items-center ${reservasStyles["reservas-page"]
          }`}
      >
        {/* ==========================================
            RESERVAS PENDENTES
        ========================================== */}

        <div
          className={`${adminStyles.container} ${reservasStyles["reservas-page-container"]
            } mt-4`}
        >
          <div className="row">
            <div className="col-md-12">
              <div className={`card ${reservasStyles["reservas-card"]}`}>
                <div className="card-header">
                  <h4 className={reservasStyles["reservas-card-title"]}>
                    Agendamentos pendentes
                    <span id="detalhes-usuario">
                      {totalreservasPendentes}
                    </span>
                  </h4>

                  <div className={reservasStyles["reservas-filters"]}>
                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]
                        }`}
                    >
                      <label className="pr-1 text-black">
                        Data e hora inicial:
                      </label>

                      <DatePicker
                        id="filter_data_inicio"
                        selected={startDate}
                        onChange={handleStartDateChange}
                        showTimeSelect
                        isClearable
                        timeFormat="p"
                        timeIntervals={15}
                        timeCaption="Horário"
                        dateFormat="Pp"
                        locale={ptBR}
                        placeholderText="Data de início"
                        className={reservasStyles["reservas-datepicker"]}
                        calendarClassName={reservasStyles["reservas-calendar"]}
                        popperClassName={reservasStyles["reservas-datepicker-popper"]}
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

                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]
                        }`}
                    >
                      <label className="pl-2 pr-1 text-black">
                        Data e hora final:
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
                        className={reservasStyles["reservas-datepicker"]}
                        calendarClassName={reservasStyles["reservas-calendar"]}
                        popperClassName={reservasStyles["reservas-datepicker-popper"]}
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

                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]
                        }`}
                    >
                      <label
                        className="pr-1 pl-2 text-black"
                        htmlFor="filter_sala"
                      >
                        Sala alocada:
                      </label>

                      <select
                        className={reservasStyles["reservas-control"]}
                        id="filter_sala"
                        name="filter_sala"
                        onChange={(e) =>
                          setFilterSalaAlocada(e.target.value)
                        }
                        value={filterSalaAlocada}
                        required
                      >
                        <option value="">--Todas as salas--</option>

                        {salas.map((sala) => (
                          <option key={sala.id} value={sala.id}>
                            {sala.nome}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]
                        }`}
                    >
                      <label
                        className="pl-2 pr-1 text-black"
                        htmlFor="filter_nome"
                      >
                        Nome do alocador:
                      </label>

                      <input
                        className={reservasStyles["reservas-control"]}
                        type="text"
                        id="filter_nome"
                        name="filter_nome"
                        autoComplete="off"
                        onChange={(e) =>
                          setFilterAlocador(e.target.value)
                        }
                        value={filterAlocador}
                      />
                    </div>
                  </div>
                </div>

                <div className="card-body">
                  <div
                    className={reservasStyles["reservas-table-wrapper"]}
                    role="region"
                    aria-label="Tabela de reservas pendentes"
                    tabIndex={0}
                  >
                    <table
                      className="table table-bordered table-striped"
                      id="reservas"
                    >
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Data e hora de início da reserva</th>
                          <th>Data e hora do final da reserva</th>
                          <th>Sala alocada</th>
                          <th>Nome do Alocador</th>
                          <th>Ações</th>
                        </tr>
                      </thead>

                      <tbody>
                        {renderTableRows(
                          reservasPendentes,
                          "pendentes"
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==========================================
            RESERVAS APROVADAS
        ========================================== */}

        <div
          className={`${adminStyles.container} ${reservasStyles["reservas-page-container"]
            } mt-4`}
        >
          <div className="row">
            <div className="col-md-12">
              <div className={`card ${reservasStyles["reservas-card"]}`}>
                <div className="card-header">
                  <h4 className={reservasStyles["reservas-card-title"]}>
                    <div className="flex flex-col items-start justify-between md:flex-row md:items-center w-full gap-4">
                      <div className={reservasStyles["reservas-card-title"]}>
                        Agendamentos aprovados
                        <span id="detalhes-usuario">
                          {totalreservasAprovadas}
                        </span>
                      </div>


                      <button
                        type="button"
                        onClick={handleAdd}
                        className={`btn btn-primary ${reservasStyles["reservas-add-button"]
                          }`}
                      >
                        Adicionar agendamento
                      </button>
                    </div>
                  </h4>

                  <div className={reservasStyles["reservas-filters"]}>
                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]}`}
                    >
                      <label
                        htmlFor="filter_data_inicio_aprov"
                        className="text-black"
                      >
                        Data e hora inicial:
                      </label>

                      <DatePicker
                        id="filter_data_inicio_aprov"
                        selected={startDateAprov ?? null}
                        onChange={handleStartDateChangeAprov}
                        wrapperClassName={reservasStyles.datePickerWrapper}
                        showTimeSelect
                        isClearable
                        timeFormat="HH:mm"
                        timeIntervals={15}
                        timeCaption="Horário"
                        dateFormat="dd/MM/yyyy HH:mm"
                        locale={ptBR}
                        placeholderText="Data de início"
                        className={reservasStyles["reservas-datepicker"]}
                        calendarClassName={reservasStyles["reservas-calendar"]}
                        popperClassName={reservasStyles["reservas-datepicker-popper"]}
                        popperPlacement="bottom-start"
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

                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]
                        }`}
                    >
                      <label className="pl-2 pr-1 text-black">
                        Data e hora final:
                      </label>

                      <DatePicker
                        id="filter_data_fim_aprov"
                        selected={endDate}
                        onChange={handleEndDateChangeAprov}
                        showTimeSelect
                        timeFormat="p"
                        timeIntervals={15}
                        timeCaption="Horário"
                        dateFormat="Pp"
                        locale={ptBR}
                        placeholderText="Data de fim"
                        className={reservasStyles["reservas-datepicker"]}
                        calendarClassName={reservasStyles["reservas-calendar"]}
                        popperClassName={reservasStyles["reservas-datepicker-popper"]}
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

                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]
                        }`}
                    >
                      <label
                        className="pr-1 pl-2 text-black"
                        htmlFor="sala_aprov"
                      >
                        Sala alocada:
                      </label>

                      <select
                        className={reservasStyles["reservas-control"]}
                        id="sala_aprov"
                        name="sala_aprov"
                        onChange={(e) =>
                          setFilterSalaAlocadaAprovada(e.target.value)
                        }
                        value={filterSalaAlocadaAprovada}
                        required
                      >
                        <option value="">--Todas as salas--</option>

                        {salas.map((sala) => (
                          <option key={sala.id} value={sala.id}>
                            {sala.nome}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div
                      className={`form-group ${reservasStyles["reservas-filter-field"]
                        }`}
                    >
                      <label
                        className="pl-2 pr-1 text-black"
                        htmlFor="nome_aprov"
                      >
                        Nome do alocador:
                      </label>

                      <input
                        className={reservasStyles["reservas-control"]}
                        type="text"
                        id="nome_aprov"
                        name="nome_aprov"
                        autoComplete="off"
                        onChange={(e) =>
                          setFilterAlocadorAprovada(e.target.value)
                        }
                        value={filterAlocadorAprovada}
                      />
                    </div>
                  </div>
                </div>

                <div className="card-body">
                  <div
                    className={reservasStyles["reservas-table-wrapper"]}
                    role="region"
                    aria-label="Tabela de reservas aprovadas"
                    tabIndex={0}
                  >
                    <table
                      className="table table-bordered table-striped"
                      id="reservas_aprov"
                    >
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Data e hora de início da reserva</th>
                          <th>Data e hora do final da reserva</th>
                          <th>Sala alocada</th>
                          <th>Nome do Alocador</th>
                          <th>Ações</th>
                        </tr>
                      </thead>

                      <tbody>
                        {renderTableRows(
                          reservasAprovadas,
                          "aprovados"
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==========================================
            BOTÃO DE EXIBIÇÃO DAS RESERVAS CONCLUÍDAS
        ========================================== */}

        <button
          type="button"
          className={`btn btn-secondary mt-6 ${reservasStyles["reservas-toggle-button"]
            }`}
          onClick={handleShowConcluidas}
        >
          {showConcluidas
            ? "Ocultar reservas concluídas"
            : "Visualizar reservas concluídas"}
        </button>

        {/* ==========================================
            RESERVAS CONCLUÍDAS
        ========================================== */}

        {showConcluidas && (
          <div
            className={`${adminStyles.container} ${reservasStyles["reservas-page-container"]
              } mt-4`}
          >
            <div className="row">
              <div className="col-md-12">
                <div
                  className={`card ${reservasStyles["reservas-card"]}`}
                >
                  <div className="card-header">
                    <h4 className={reservasStyles["reservas-card-title"]}>
                      Agendamentos concluídos
                      <span id="detalhes-usuario">
                        {totalreservasConcluidas}
                      </span>
                    </h4>

                    <div className={reservasStyles["reservas-filters"]}>
                      <div
                        className={`form-group ${reservasStyles["reservas-filter-field"]
                          }`}
                      >
                        <label className="pr-1 text-black">
                          Data e hora inicial:
                        </label>

                        <DatePicker
                          id="filter_data_inicio_conc"
                          selected={startDate}
                          onChange={handleStartDateChange}
                          showTimeSelect
                          isClearable
                          timeFormat="p"
                          timeIntervals={15}
                          timeCaption="Horário"
                          dateFormat="Pp"
                          locale={ptBR}
                          placeholderText="Data de início"
                          className={reservasStyles["reservas-datepicker"]}
                          calendarClassName={reservasStyles["reservas-calendar"]}
                          popperClassName={reservasStyles["reservas-datepicker-popper"]}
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

                      <div
                        className={`form-group ${reservasStyles["reservas-filter-field"]
                          }`}
                      >
                        <label className="pl-2 pr-1 text-black">
                          Data e hora:
                        </label>

                        <DatePicker
                          id="filter_data_fim_Conc"
                          selected={endDateConc}
                          onChange={handleEndDateChangeConc}
                          showTimeSelect
                          timeFormat="p"
                          timeIntervals={15}
                          timeCaption="Horário"
                          dateFormat="Pp"
                          locale={ptBR}
                          placeholderText="Data de fim"
                          className={reservasStyles["reservas-datepicker"]}
                          calendarClassName={reservasStyles["reservas-calendar"]}
                          popperClassName={reservasStyles["reservas-datepicker-popper"]}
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

                      <div
                        className={`form-group ${reservasStyles["reservas-filter-field"]
                          }`}
                      >
                        <label
                          className="pr-1 pl-2 text-black"
                          htmlFor="sala_conc"
                        >
                          Sala alocada:
                        </label>

                        <select
                          className={reservasStyles["reservas-control"]}
                          id="sala_conc"
                          name="sala_conc"
                          onChange={(e) =>
                            setFilterSalaAlocadaConcluida(e.target.value)
                          }
                          value={filterSalaAlocadaConcluida}
                          required
                        >
                          <option value="">--Todas as salas--</option>

                          {salas.map((sala) => (
                            <option key={sala.id} value={sala.id}>
                              {sala.nome}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div
                        className={`form-group ${reservasStyles["reservas-filter-field"]
                          }`}
                      >
                        <label
                          className="pl-2 pr-1 text-black"
                          htmlFor="nome_conc"
                        >
                          Nome do alocador:
                        </label>

                        <input
                          className={reservasStyles["reservas-control"]}
                          type="text"
                          id="nome_conc"
                          name="nome_conc"
                          autoComplete="off"
                          onChange={(e) =>
                            setFilterAlocadorConcluida(e.target.value)
                          }
                          value={filterAlocadorConcluida}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="card-body">
                    <div
                      className={reservasStyles["reservas-table-wrapper"]}
                      role="region"
                      aria-label="Tabela de reservas concluídas"
                      tabIndex={0}
                    >
                      <table
                        className="table table-bordered table-striped"
                        id="reservas_conc"
                      >
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Data e hora de início da reserva</th>
                            <th>Data e hora do final da reserva</th>
                            <th>Sala alocada</th>
                            <th>Nome do Alocador</th>
                          </tr>
                        </thead>

                        <tbody>
                          {renderTableRows(
                            reservasConcluidas,
                            "concluidas"
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Toast ref={toast} position="bottom-right" />
    </AdminLayout>
  );
};