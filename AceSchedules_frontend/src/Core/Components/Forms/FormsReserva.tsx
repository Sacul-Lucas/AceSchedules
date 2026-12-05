import React, { FormEventHandler, useEffect, useState } from 'react';

import { startOfMonth, endOfMonth, isWithinInterval, addHours } from 'date-fns';

import { parseStringToDate } from '../../Lib/Utils/DateUtils';
import { API_BASE_URL } from '../../../Config';
import { ptBR } from 'date-fns/locale';

import DatePicker from "react-datepicker";

import reservasStyles from "../../Css/Owned/Reservas.module.css"

import "react-datepicker/dist/react-datepicker.css";


interface Sala {
  id: string;
  nome: string;
}

export interface Reserva {
  id: number;
  data: string;
  hora: string;
  idSalaAlocada: number
  salaAlocada: string;
  locador: string;
  emailLocador: string;
  contatoLocador: string;
  cnpjLocador: string;
  status: boolean;
}

interface FormsReservaProps {
  selectid?: number | undefined;
  selectvalue: string;
  selectedReserva: Reserva | null;
  formVER: boolean;
  formID: string;
  idSalaAlocada: string;
  idData: string;
  idHora: string;
  edit: boolean;
  salaAction?: FormEventHandler<HTMLLabelElement> | undefined | any;
}

export const FormsReserva: React.FC<FormsReservaProps> = ({
  selectvalue,
  selectedReserva,
  formVER,
  formID,
  idSalaAlocada,
  idData,
  idHora,
  salaAction,
  selectid
}) => {
  const [startDate, setStartDate] = useState<Date | null>(parseStringToDate(selectedReserva?.data));
  const [endDate, setEndDate] = useState<Date | null>(parseStringToDate(selectedReserva?.hora));
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  const formatMonthWithCapital = (month: string) => {
    return month.charAt(0).toUpperCase() + month.slice(1);
  };

  const isDateWithinMonth = (date: Date) => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    return isWithinInterval(date, { start: monthStart, end: monthEnd });
  };

  const handleMonthChange = (date: Date) => {
    setCurrentMonth(date);
  };

  const handleStartDateChange = (date: Date | null) => {
    if (date) {
      setStartDate(date);
      setEndDate(null);
    }
  };

  const handleEndDateChange = (date: Date | null) => {
    if (date) {
      setEndDate(date);
    }
  };

  const [salas, setSalas] = useState<Sala[]>([]);

  useEffect(() => {
    setStartDate(parseStringToDate(selectedReserva?.data));
    setEndDate(parseStringToDate(selectedReserva?.hora));
    setCurrentMonth(
      parseStringToDate(selectedReserva?.data) || new Date()
    );
  }, [selectedReserva]);

  useEffect(() => {
    const fetchSalas = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/adminPaths/Salas`, { credentials: 'include' });
        const data = await response.json();

        if (data && Array.isArray(data.salas)) {
          setSalas(data.salas);
        } else {
          console.error('Erro: Salas não são um array', data);
        }
      } catch (error) {
        console.error('Erro ao buscar as salas:', error);
      }
    };

    fetchSalas();
  }, []);

  return (
    <div>
      {formVER === false ? (
        <div>
          <div className="modal-body">
            <div className="mb-3">
              <label>Nome da sala alocada</label>
              <p id="view_nome" className="form-control">{selectedReserva?.salaAlocada}</p>
            </div>
            <div className="mb-3">
              <label>Data e hora de início da reserva</label>
              <p id="view_data" className="form-control">
                {selectedReserva ? selectedReserva.data : ''}
              </p>
            </div>
            <div className="mb-3">
              <label>Data e hora do final da reserva</label>
              <p id="view_hora" className="form-control">{selectedReserva?.hora}</p>
            </div>
            <div className="mb-3">
              <label>Locador da sala</label>
              <p id="view_locador" className="form-control">{selectedReserva?.locador}</p>
            </div>
            <div className="mb-3">
              <label>Email do locador</label>
              <p id="view_email" className="form-control text-ellipsis overflow-hidden whitespace-nowrap overflow-x-auto">{selectedReserva?.emailLocador}</p>
            </div>
            <div className="mb-3">
              <label>Contato do locador</label>
              <p id="view_contato" className="form-control">{selectedReserva?.contatoLocador}</p>
            </div>
            <div className="mb-3">
              <label>CNPJ do locador</label>
              <p id="view_cnpj" className="form-control">{selectedReserva?.cnpjLocador}</p>
            </div>
          </div>
        </div>
      ) : (
        <form id={formID} method="POST">
          <div className="modal-body">
            <div className="mb-3">
              <label htmlFor={idSalaAlocada}>Sala Alocada</label>
              <select className="form-control" id={idSalaAlocada} onChange={salaAction} defaultValue={selectvalue}>
                {selectvalue && typeof selectvalue === 'string' ? (
                  <option value={selectid}>{selectvalue}</option>
                ) : (
                  <option value="" disabled>Selecione uma sala</option>
                )}
                {salas.map((sala) => (
                  <option key={`${sala.id}-${sala.nome}`} value={sala.id}>
                    {sala.nome}
                  </option>
                ))}
              </select>

            </div>
            <div className="flex flex-col mb-3">
              <label>Data e hora de início da reserva</label>
              <DatePicker
                id={idData}
                selected={startDate}
                onChange={handleStartDateChange}
                showTimeSelect
                timeFormat="p"
                timeIntervals={15}
                timeCaption="Horário"
                dateFormat="Pp"
                locale={ptBR}
                placeholderText="Data de início"
                className={reservasStyles["reservas-datepicker"]}
                calendarClassName={reservasStyles["reservas-calendar"]}
                popperClassName={reservasStyles["reservas-datepicker-popper"]}
                portalId={`${idData}-datepicker-portal`}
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
            <div className="flex flex-col mb-3">
              <label>Data e hora do final da reserva</label>
              <DatePicker
                id={idHora}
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
                portalId={`${idHora}-datepicker-portal`}
                popperPlacement="bottom-start"
                filterDate={isDateWithinMonth}
                onMonthChange={handleMonthChange}
                minDate={startDate || undefined}
                minTime={startDate ? addHours(startDate, 1) : undefined}
                maxTime={startDate ? endOfMonth(startDate) : undefined}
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
          </div>
        </form>
      )}
    </div>
  );
};