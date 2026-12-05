import React, { useEffect, useRef, useState } from "react";

import { AdminPopups } from "../../Core/Components/Pop-ups/AdminPopups";
import { AdminLayout } from "../../Core/Components/Layout/AdminLayout";
import { API_BASE_URL } from "../../Config";

import { Toast } from "primereact/toast";

import adminStyles from "../../Core/Css/Owned/AdminRoom.module.css";
import salasStyles from "../../Core/Css/Owned/Salas.module.css";

import "bootstrap/dist/css/bootstrap.min.css";

export const Salas: React.FC = () => {
    const [salas, setSalas] = useState<any[]>([]);
    const [totalSalas, setTotalSalas] = useState(0);
    const [bloqueadasSalas, setBloqueadasSalas] = useState(0);

    const [filterNome, setFilterNome] = useState("");
    const [apenasBloqueadas, setApenasBloqueadas] = useState(false);

    const [show, setShow] = useState(false);
    const [selectedSala, setSelectedSala] = useState<any>(null);

    const [viewMode, setViewMode] = useState(false);
    const [editMode, setEditMode] = useState(false);

    const toast = useRef<Toast>(null);

    const toastOptions = {
        life: 2000,
        closable: false,
    };

    // --------------------------------------------------
    // CONTROLE DO MODAL
    // --------------------------------------------------

    const handleClose = () => setShow(false);

    const handleAdd = async () => {
        setViewMode(false);
        setEditMode(false);
        setSelectedSala(null);
        setShow(true);
    };

    // --------------------------------------------------
    // VISUALIZAR SALA
    // --------------------------------------------------

    const handleView = async (id: number) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Salas/Visualizar/${id}`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data = await response.json();

                if (data.success) {
                    const adjustedData = {
                        id: data.data.id,
                        nome: data.data.nome,
                        descricao: data.data.descricao,
                        status: data.data.status,
                        backImg: data.data.backImg,
                        caracteristicas: data.data.caracteristicas,
                    };

                    setSelectedSala(adjustedData);
                } else {
                    alert(data.message);
                }
            } else {
                console.error(
                    "Erro ao carregar dados da sala:",
                    response.statusText
                );
            }

            setViewMode(true);
            setEditMode(false);
            setShow(true);
        } catch (error) {
            console.error("Erro ao buscar a sala:", error);
        }
    };

    // --------------------------------------------------
    // EDITAR SALA
    // --------------------------------------------------

    const handleEdit = async (id: number) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Salas/Visualizar/${id}`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data = await response.json();

                if (data.success) {
                    const adjustedData = {
                        id: data.data.id,
                        nome: data.data.nome,
                        descricao: data.data.descricao,
                        status: data.data.status,
                        backImg: data.data.backImg,
                        caracteristicas: data.data.caracteristicas,
                    };

                    setSelectedSala(adjustedData);

                    console.log(adjustedData.backImg);
                } else {
                    alert(data.message);
                }
            } else {
                console.error(
                    "Erro ao carregar dados da sala:",
                    response.statusText
                );
            }

            setViewMode(false);
            setEditMode(true);
            setShow(true);
        } catch (error) {
            console.error("Erro ao buscar a sala:", error);
        }
    };

    // --------------------------------------------------
    // SALVAR SALA
    // --------------------------------------------------

    const actionSave = async (formData: FormData) => {
        formData.forEach((value: any, key: string) => {
            console.log(`Chave: ${key}, Valor: ${value}`);
        });

        console.log("Arquivo de imagem:", formData.get("backImg"));

        try {
            const endpoint = editMode
                ? `${API_BASE_URL}/adminPaths/Salas/Editar`
                : `${API_BASE_URL}/adminPaths/Salas/Criar`;

            const response = await fetch(endpoint, {
                method: "POST",
                body: formData,
                credentials: "include",
            });

            const responseText = await response.text();

            console.log("Resposta do servidor:", responseText);

            if (!response.ok) {
                throw new Error(
                    responseText || `Erro HTTP: ${response.status}`
                );
            }

            if (responseText) {
                const data = JSON.parse(responseText);

                console.log("Sala salva com sucesso:", data);

                loadSalas();
                handleClose();
                setSelectedSala(null);
            } else {
                throw new Error("Resposta vazia do servidor");
            }
        } catch (error) {
            let errorMessage = "Ocorreu um erro desconhecido";

            if (error instanceof Error) {
                errorMessage = error.message;
            }

            console.error("Erro ao salvar sala:", errorMessage);

            alert(`Erro: ${errorMessage}`);
        }
    };

    // --------------------------------------------------
    // CARREGAR SALAS
    // --------------------------------------------------

    const loadSalas = async () => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Salas?filter_nome=${encodeURIComponent(
                    filterNome
                )}&apenas_bloqueadas=${apenasBloqueadas}`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data = await response.json();

                setSalas(data.salas);
                setTotalSalas(data.total);
                setBloqueadasSalas(data.bloqueadas);
            } else {
                console.error(
                    "Erro ao carregar dados das salas:",
                    response.statusText
                );
            }
        } catch (error) {
            console.error("Erro ao carregar dados das salas:", error);
        }
    };

    // --------------------------------------------------
    // EXCLUIR SALA
    // --------------------------------------------------

    const handleDelete = async (id: number) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Salas/Deletar`,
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

                loadSalas();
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
                    "Não foi possível deletar a sala no momento. Tente novamente mais tarde.",
                ...toastOptions,
            });
        }
    };

    // --------------------------------------------------
    // ATUALIZAÇÃO DOS FILTROS
    // --------------------------------------------------

    useEffect(() => {
        loadSalas();
    }, [filterNome, apenasBloqueadas]);

    // --------------------------------------------------
    // RENDERIZAÇÃO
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
                        ? "Editar sala"
                        : viewMode
                            ? "Visualizar sala"
                            : "Criar sala"
                }
                selectedSala={selectedSala}
                show={show}
                handleClose={handleClose}
                onSave={actionSave}
            />

            <div className={salasStyles["salas-page"]}>
                <div
                    className={`${adminStyles.container} ${salasStyles["salas-page-container"]} mt-4`}
                >
                    <div className="row">
                        <div className="col-md-12">
                            <div className={`card ${salasStyles["salas-card"]}`}>

                                {/* CABEÇALHO */}

                                <div className="card-header">
                                    <div className={salasStyles["salas-card-header-content"]}>

                                        <h4 className={salasStyles["salas-card-title"]}>
                                            {!apenasBloqueadas && (
                                                <p id="quantidade_salas_text">
                                                    Salas
                                                    <span id="total_salas">
                                                        {totalSalas}
                                                    </span>
                                                </p>
                                            )}

                                            <p>
                                                Salas bloqueadas
                                                <span id="bloqueadas_salas">
                                                    {bloqueadasSalas}
                                                </span>
                                            </p>
                                        </h4>

                                        <button
                                            type="button"
                                            onClick={handleAdd}
                                            className={`btn btn-primary ${salasStyles["salas-add-button"]}`}
                                        >
                                            Adicionar sala
                                        </button>

                                    </div>

                                    {/* FILTROS */}

                                    <div className={salasStyles["salas-filters"]}>

                                        <div className={salasStyles["salas-filter-field"]}>
                                            <label htmlFor="filter_nome">
                                                Nome da sala:
                                            </label>

                                            <input
                                                className={salasStyles["salas-control"]}
                                                type="text"
                                                id="filter_nome"
                                                name="filter_nome"
                                                autoComplete="off"
                                                value={filterNome}
                                                onChange={(e) =>
                                                    setFilterNome(e.target.value)
                                                }
                                            />
                                        </div>

                                        <div className={salasStyles["salas-checkbox-field"]}>
                                            <input
                                                type="checkbox"
                                                id="apenas_bloqueadas"
                                                name="apenas_bloqueadas"
                                                checked={apenasBloqueadas}
                                                onChange={(e) =>
                                                    setApenasBloqueadas(
                                                        e.target.checked
                                                    )
                                                }
                                            />

                                            <label htmlFor="apenas_bloqueadas">
                                                Mostrar apenas bloqueadas
                                            </label>
                                        </div>

                                    </div>
                                </div>

                                {/* TABELA */}

                                <div className="card-body">
                                    <div
                                        className={salasStyles["salas-table-wrapper"]}
                                        role="region"
                                        aria-label="Tabela de salas"
                                        tabIndex={0}
                                    >
                                        <table
                                            className="table table-bordered table-striped"
                                            id="salas"
                                        >
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Nome da Sala</th>
                                                    <th>Ações</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {salas.length > 0 ? (
                                                    salas.map((sala) => (
                                                        <tr key={sala.id}>
                                                            <td>
                                                                {sala.id}
                                                            </td>

                                                            <td
                                                                className={
                                                                    sala.status === "1"
                                                                        ? salasStyles["salas-name-blocked"]
                                                                        : ""
                                                                }
                                                            >
                                                                {sala.nome}
                                                            </td>

                                                            <td>
                                                                <div className={salasStyles["salas-row-actions"]}>

                                                                    <button
                                                                        type="button"
                                                                        data-id={sala.id}
                                                                        onClick={() =>
                                                                            handleView(sala.id)
                                                                        }
                                                                        className="viewBtn btn btn-info btn-sm text-white"
                                                                    >
                                                                        Visualizar
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        data-id={sala.id}
                                                                        onClick={() =>
                                                                            handleEdit(sala.id)
                                                                        }
                                                                        className="editBtn btn btn-success btn-sm"
                                                                    >
                                                                        Editar
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        data-id={sala.id}
                                                                        onClick={() =>
                                                                            handleDelete(sala.id)
                                                                        }
                                                                        className="deleteBtn btn btn-danger btn-sm"
                                                                    >
                                                                        Deletar
                                                                    </button>

                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={3}>
                                                            Nenhuma sala encontrada.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Toast ref={toast} position="bottom-right" />
        </AdminLayout>
    );
};