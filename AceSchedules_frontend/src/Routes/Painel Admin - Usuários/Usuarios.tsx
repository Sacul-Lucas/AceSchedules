import React, { useEffect, useRef, useState } from "react";

import { registerFormSchema } from "../../Core/Lib/Utils/AuthFormSchema";
import { AdminPopups } from "../../Core/Components/Pop-ups/AdminPopups";
import { AdminLayout } from "../../Core/Components/Layout/AdminLayout";
import { API_BASE_URL } from "../../Config";
import { Toast } from "primereact/toast";

import adminStyles from "../../Core/Css/Owned/AdminRoom.module.css";
import usuariosStyles from "../../Core/Css/Owned/Usuários.module.css";

import "bootstrap/dist/css/bootstrap.min.css";

export const Usuarios: React.FC = () => {
    const [usuarios, setUsuarios] = useState<any[]>([]);
    const [totalUsuarios, setTotalUsuarios] = useState(0);

    const [filterNome, setFilterNome] = useState<string>("");
    const [filterEmail, setFilterEmail] = useState<string>("");
    const [filterUserType, setFilterUserType] = useState<string>("");

    const [show, setShow] = useState(false);
    const [selectedUser, setselectedUser] = useState<any>(null);
    const [viewMode, setViewMode] = useState(false);
    const [editMode, setEditMode] = useState(false);

    const toast = useRef<Toast>(null);

    const toastOptions = {
        life: 2000,
        closable: false,
    };

    const [formErrors, setFormErrors] = useState({});

    const handleClose = () => setShow(false);

    const loadUsuarios = async () => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Usuarios/?nome=${encodeURIComponent(filterNome)}&email=${encodeURIComponent(filterEmail)}&user_type=${encodeURIComponent(filterUserType)}`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data = await response.json();

                setUsuarios(data.Usuarios || []);
                setTotalUsuarios(data.total || 0);
            } else {
                console.error(
                    "Erro ao carregar dados dos Usuarios:",
                    response.statusText
                );

                setUsuarios([]);
                setTotalUsuarios(0);
            }
        } catch (error) {
            console.error("Erro ao carregar dados dos Usuarios:", error);

            setUsuarios([]);
            setTotalUsuarios(0);
        }
    };

    const handleAdd = async () => {
        setViewMode(false);
        setEditMode(false);
        setselectedUser(null);
        setFormErrors({});
        setShow(true);
    };

    const handleView = async (id: number) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Usuarios/Visualizar/${id}`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data = await response.json();

                if (data.success) {
                    setselectedUser(data.data);
                } else {
                    alert(data.message);
                    return;
                }
            } else {
                console.error(
                    "Erro ao carregar dados do usuário:",
                    response.statusText
                );
                return;
            }

            setViewMode(true);
            setEditMode(false);
            setFormErrors({});
            setShow(true);
        } catch (error) {
            console.error("Erro ao buscar o usuário:", error);
        }
    };

    const handleEdit = async (id: number) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Usuarios/Visualizar/${id}`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data = await response.json();

                if (data.success) {
                    setselectedUser(data.data);
                } else {
                    alert(data.message);
                    return;
                }
            } else {
                console.error(
                    "Erro ao carregar dados do usuário:",
                    response.statusText
                );
                return;
            }

            setViewMode(false);
            setEditMode(true);
            setFormErrors({});
            setShow(true);
        } catch (error) {
            console.error("Erro ao buscar o usuário:", error);
        }
    };

    const actionSave = async (formData: any) => {
        const formResult = registerFormSchema.safeParse(formData);

        if (!formResult.success) {
            const fieldErrors = formResult.error.flatten().fieldErrors;
            setFormErrors(fieldErrors);
            return;
        }

        setFormErrors({});

        try {
            const endpoint =
                editMode === true
                    ? `${API_BASE_URL}/adminPaths/Usuarios/Editar`
                    : `${API_BASE_URL}/adminPaths/Usuarios/Criar`;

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
                loadUsuarios();
                handleClose();
            } else {
                alert(result.message);
            }
        } catch (error) {
            console.error("Erro ao salvar usuário:", error);
        }
    };

    const actionDelete = async (id: number) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/adminPaths/Usuarios/Deletar`,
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

                loadUsuarios();
            } else {
                toast.current?.show({
                    severity: "error",
                    summary: "Erro",
                    detail: result.message,
                    ...toastOptions,
                });
            }
        } catch (error) {
            console.error("Erro ao deletar usuário:", error);

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail:
                    "Não foi possível deletar o usuário no momento. Tente novamente mais tarde.",
                ...toastOptions,
            });
        }
    };

    useEffect(() => {
        loadUsuarios();
    }, [filterNome, filterEmail, filterUserType]);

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
                        ? "Editar usuário"
                        : viewMode
                            ? "Visualizar usuário"
                            : "Criar usuário"
                }
                show={show}
                handleClose={handleClose}
                selectedUser={selectedUser}
                authFormErrors={formErrors}
                onSave={actionSave}
            />

            <div className={usuariosStyles["usuarios-page"]}>
                <div
                    className={`${adminStyles.container} ${usuariosStyles["usuarios-page-container"]} mt-4`}
                >
                    <div className="row">
                        <div className="col-md-12">
                            <div className={`card ${usuariosStyles["usuarios-card"]}`}>
                                <div
                                    className={`card-header ${usuariosStyles["usuarios-card-header"]}`}
                                >
                                    <div
                                        className={
                                            usuariosStyles["usuarios-card-header-content"]
                                        }
                                    >
                                        <div>
                                            <h4
                                                className={
                                                    usuariosStyles["usuarios-card-title"]
                                                }
                                            >
                                                Usuários
                                                <span id="detalhes-usuario">
                                                    {totalUsuarios}
                                                </span>

                                            </h4>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleAdd}
                                            className={`btn btn-primary ${usuariosStyles["usuarios-add-button"]}`}
                                        >
                                            Adicionar usuário
                                        </button>
                                    </div>

                                    <div className={usuariosStyles["usuarios-filters"]}>
                                        <div
                                            className={
                                                usuariosStyles["usuarios-filter-field"]
                                            }
                                        >
                                            <label
                                                htmlFor="filter_nome"
                                                className={
                                                    usuariosStyles["usuarios-filter-label"]
                                                }
                                            >
                                                Nome do usuário:
                                            </label>

                                            <input
                                                className={`form-control ${usuariosStyles["usuarios-control"]}`}
                                                type="text"
                                                id="filter_nome"
                                                name="filter_nome"
                                                autoComplete="off"
                                                placeholder="Pesquisar por nome"
                                                value={filterNome}
                                                onChange={(e) =>
                                                    setFilterNome(e.target.value)
                                                }
                                            />
                                        </div>

                                        <div
                                            className={
                                                usuariosStyles["usuarios-filter-field"]
                                            }
                                        >
                                            <label
                                                htmlFor="filter_Email"
                                                className={
                                                    usuariosStyles["usuarios-filter-label"]
                                                }
                                            >
                                                Email:
                                            </label>

                                            <input
                                                className={`form-control ${usuariosStyles["usuarios-control"]}`}
                                                type="email"
                                                id="filter_Email"
                                                name="filter_Email"
                                                placeholder="Pesquisar por email"
                                                value={filterEmail}
                                                onChange={(e) =>
                                                    setFilterEmail(e.target.value)
                                                }
                                            />
                                        </div>

                                        <div
                                            className={
                                                usuariosStyles["usuarios-filter-field"]
                                            }
                                        >
                                            <label
                                                htmlFor="filter_user"
                                                className={
                                                    usuariosStyles["usuarios-filter-label"]
                                                }
                                            >
                                                Tipo de usuário:
                                            </label>

                                            <select
                                                className={`form-select ${usuariosStyles["usuarios-control"]}`}
                                                id="filter_user"
                                                name="filter_user"
                                                value={filterUserType}
                                                onChange={(e) =>
                                                    setFilterUserType(e.target.value)
                                                }
                                            >
                                                <option value="">
                                                    --- Todos ---
                                                </option>

                                                <option value="Empresa">
                                                    Empresa
                                                </option>

                                                <option value="Administrador">
                                                    Administrador
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className={`card-body ${usuariosStyles["usuarios-card-body"]}`}>
                                    <div
                                        className={
                                            usuariosStyles["usuarios-table-wrapper"]
                                        }
                                    >
                                        <table
                                            className={`table table-bordered table-striped ${usuariosStyles["usuarios-table"]}`}
                                            id="usuarios"
                                        >
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Usuário</th>
                                                    <th>Email</th>
                                                    <th>Tipo de Usuário</th>
                                                    <th>Ações</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {usuarios.length > 0 ? (
                                                    usuarios.map((usuario) => (
                                                        <tr key={usuario.id}>
                                                            <td>
                                                                {usuario.id}
                                                            </td>

                                                            <td>
                                                                {usuario.usuario}
                                                            </td>

                                                            <td>
                                                                {usuario.email}
                                                            </td>

                                                            <td>
                                                                {usuario.usertype}
                                                            </td>

                                                            <td>
                                                                <div
                                                                    className={
                                                                        usuariosStyles["usuarios-row-actions"]
                                                                    }
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        data-id={usuario.id}
                                                                        className="btn btn-info btn-sm text-white"
                                                                        onClick={() =>
                                                                            handleView(
                                                                                usuario.id
                                                                            )
                                                                        }
                                                                    >
                                                                        Visualizar
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        data-id={usuario.id}
                                                                        className="btn btn-success btn-sm"
                                                                        onClick={() =>
                                                                            handleEdit(
                                                                                usuario.id
                                                                            )
                                                                        }
                                                                    >
                                                                        Editar
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        data-id={usuario.id}
                                                                        className="btn btn-danger btn-sm"
                                                                        onClick={() =>
                                                                            actionDelete(
                                                                                usuario.id
                                                                            )
                                                                        }
                                                                    >
                                                                        Deletar
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td
                                                            colSpan={5}
                                                            className={
                                                                usuariosStyles["usuarios-empty"]
                                                            }
                                                        >
                                                            Nenhum usuário encontrado.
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