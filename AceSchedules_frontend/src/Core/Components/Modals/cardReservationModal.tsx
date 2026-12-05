import { useState, useEffect, useRef } from "react";

import {
    isWithinInterval,
    startOfMonth,
    endOfMonth,
    setMinutes,
    addHours,
    setHours,
} from 'date-fns';

import { CreateReservationAction } from "../../Actions/CreateReservationAction";
import { formatDateForMySQL } from "../../Lib/Utils/DateUtils";
import { Toast } from 'primereact/toast';
import { ptBR } from 'date-fns/locale';

import DatePicker from "react-datepicker";

import "react-datepicker/dist/react-datepicker.css";
import reservationStyles from '../../Css/Owned/Painel.module.css';

interface CardReservationModalProps {
    onClose: () => void;
    salaAlocada: number;
}

export const CardReservationModal: React.FC<CardReservationModalProps> = ({
    onClose,
    salaAlocada,
}) => {
    const reservationRef = useRef<HTMLDialogElement>(null);
    const controlsContainerRef = useRef<HTMLDivElement>(null);
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
    const [showStartPicker, setShowStartPicker] = useState<boolean>(true);
    const toast = useRef<Toast>(null);

    const now = new Date();
    const isToday = startDate ? startDate.toDateString() === now.toDateString() : false;

    const minSelectableTime = isToday ? now : setHours(setMinutes(new Date(), 0), 0);
    const maxSelectableTime = setHours(setMinutes(new Date(), 45), 23);

    const isDateWithinMonth = (date: Date) => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        return isWithinInterval(date, { start: monthStart, end: monthEnd });
    };

    const handleMonthChange = (date: Date) => {
        setCurrentMonth(date);
    };

    useEffect(() => {
        const reservationModal = reservationRef.current;
        if (reservationModal) reservationModal.showModal();
        return () => {
            if (reservationModal) reservationModal.close();
        };
    }, [onClose]);

    const handleConfirm = async (e: { preventDefault: () => void }) => {
        e.preventDefault();
        const dataAgendamentoInicial = formatDateForMySQL(startDate);
        const dataAgendamentoFinal = formatDateForMySQL(endDate);

        const reservationRes = await CreateReservationAction.execute({
            dataAgendamentoInicial,
            dataAgendamentoFinal,
            salaAlocada,
        });

        const message = reservationRes.data;

        const toastOptions = {
            life: 3000,
            closable: true,
        };

        switch (reservationRes.status) {
            case 'SUCCESS':
                toast.current?.show({
                    severity: 'success',
                    summary: 'Pronto!',
                    detail: message,
                    ...toastOptions
                });
                break;
            case 'RESERVATION_ALREADY_EXISTS':
                toast.current?.show({
                    severity: 'warn',
                    summary: 'Conflito de datas e/ou horários',
                    detail: message,
                    ...toastOptions
                });
                break;
            case 'INVALID_VALUES':
                toast.current?.show({
                    severity: 'warn',
                    summary: 'Dados incompletos',
                    detail: message,
                    ...toastOptions
                });
                break;
            case 'UNKNOWN':
            default:
                toast.current?.show({
                    severity: 'error',
                    summary: 'Erro',
                    detail: message,
                    ...toastOptions
                });
                break;
        }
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

    const clearStartDate = () => {
        setStartDate(null);
        setEndDate(null);
    };

    const clearEndDate = () => {
        setEndDate(null);
    };

    const formatMonthWithCapital = (month: string) => {
        return month.charAt(0).toUpperCase() + month.slice(1);
    };

    useEffect(() => {
        const updateControlsWidth = () => {
            const controlsContainer = controlsContainerRef.current;
            const calendarContainer = document.getElementsByClassName('react-datepicker') as HTMLCollectionOf<HTMLElement>;

            if (controlsContainer && calendarContainer.length > 0) {
                const calendarWidth = calendarContainer[0].offsetWidth;
                controlsContainer.style.width = `${calendarWidth}px`;
            }
        };

        updateControlsWidth();

        const observer = new MutationObserver(updateControlsWidth);
        const calendarContainer = document.getElementsByClassName('react-datepicker')[0];
        if (calendarContainer) {
            observer.observe(calendarContainer, { attributes: true, childList: true, subtree: true });
        }

        return () => {
            observer.disconnect();
        };
    }, [controlsContainerRef]);

    return (
        <dialog ref={reservationRef} className={reservationStyles.cardModalDialog}>
            <div className={reservationStyles.cardModalContainer}>
                <div className={`flex flex-col items-center justify-center align-middle lg:!w-[30dvw] lg:!p-[2rem_3rem] ${reservationStyles.cardModal}`}>
                    <div className="mb-4">
                        <h1 className="lg:!text-[2rem]">Selecione uma data e horário</h1>
                    </div>
                    <div className="flex flex-col items-center w-full gap-4">
                        <div className={`flex flex-row gap-4 `} ref={controlsContainerRef}>
                            <div className={`relative w-full ${reservationStyles.dateRangeToggle}`}>
                                <button
                                    className={`${showStartPicker ? `${reservationStyles.active}` : ''}`}
                                    onClick={() => setShowStartPicker(true)}
                                >
                                    <div className="flex flex-col items-start">
                                        <span className={`font-semibold ${reservationStyles.label} flex flex-row gap-[55%] w-full mb-1 items-center align-middle`}>
                                            Início
                                            <span
                                                className={`${reservationStyles.clearDateBtt} ${startDate ? '!flex' : '!hidden'}`}
                                                onClick={clearStartDate}
                                            >
                                                X
                                            </span>
                                        </span>
                                        <span className={reservationStyles.selectedDate}>
                                            {startDate ? startDate.toLocaleString() : 'Escolha'}
                                        </span>
                                    </div>
                                </button>
                                <button
                                    className={`${!showStartPicker ? `${reservationStyles.active}` : ''}`}
                                    onClick={() => setShowStartPicker(false)}
                                    disabled={!startDate}
                                >
                                    <div className="flex flex-col items-start">
                                        <span className={`font-semibold ${reservationStyles.label} flex flex-row gap-[55%] w-full mb-1 items-center align-middle`}>
                                            Fim
                                            <span
                                                className={`${reservationStyles.clearDateBtt} ${endDate ? '!flex' : '!hidden'}`}
                                                onClick={clearEndDate}
                                            >
                                                X
                                            </span>
                                        </span>
                                        <span className={reservationStyles.selectedDate}>
                                            {endDate ? endDate.toLocaleString() : 'Escolha'}
                                        </span>
                                    </div>
                                </button>
                            </div>
                        </div>
                        <div className={reservationStyles.datePickerWrapper}>
                            {showStartPicker ? (
                                <DatePicker
                                    selected={startDate || undefined}
                                    onChange={handleStartDateChange}
                                    showTimeSelect
                                    timeFormat="p"
                                    timeIntervals={15}
                                    timeCaption="Horário"
                                    dateFormat="Pp"
                                    locale={ptBR}
                                    placeholderText="Data de início"
                                    className="p-2 border rounded"
                                    inline
                                    filterDate={isDateWithinMonth}
                                    onMonthChange={handleMonthChange}
                                    minDate={new Date()}
                                    minTime={minSelectableTime}
                                    maxTime={maxSelectableTime}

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
                            ) : (
                                <DatePicker
                                    selected={endDate || undefined}
                                    onChange={handleEndDateChange}
                                    showTimeSelect
                                    timeFormat="p"
                                    timeIntervals={15}
                                    timeCaption="Horário"
                                    dateFormat="Pp"
                                    locale={ptBR}
                                    placeholderText="Data de fim"
                                    className="p-2 border rounded"
                                    inline
                                    filterDate={isDateWithinMonth}
                                    onMonthChange={handleMonthChange}
                                    minDate={startDate || undefined}
                                    minTime={
                                        startDate && endDate && startDate.toDateString() === endDate.toDateString()
                                            ? addHours(startDate, 1)
                                            : setHours(setMinutes(new Date(), 0), 0)
                                    }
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
                            )}
                        </div>
                    </div>
                    <div className={`flex flex-row items-center justify-center w-full gap-5 mt-4 align-middle ${reservationStyles.cardModalContainerBtt}`}>
                        <button onClick={onClose} className="lg:!text-[0.7rem]">Cancelar</button>
                        <button onClick={handleConfirm} className="lg:!text-[0.7rem]">Confirmar</button>
                    </div>
                </div>
            </div>

            <Toast ref={toast} />
        </dialog>
    );
};
