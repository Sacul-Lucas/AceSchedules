import { useNavigate } from "react-router-dom";
import { Message } from "primereact/message";
import { useEffect, useState } from "react";
import { Avatar } from "primereact/avatar";
import { IMaskInput } from "react-imask";

import { VisualizarActionConfig } from "../../Core/Actions/VisualizarActionConfig";
import { getInitials, stringToColor } from "../../Core/Lib/Utils/Formatter";
import { PanelLayout } from "../../Core/Components/Layout/PanelLayout";
import { API_BASE_URL } from "../../Config";

import appCalendarIcon from "../../assets/icons/calendar-alt-solid.svg";

import configStyles from "../../Core/Css/Owned/Config.module.css";

export const Config = () => {
    const [selectedUser, setSelectedUser] = useState<any>();
    const [initialValues, setInitialValues] = useState<any>({});
    const [formValues, setFormValues] = useState<any>({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<any>({});

    const navigate = useNavigate();

    const handleGetSelectedUser = async () => {
        const getSelectedUser = await VisualizarActionConfig.execute();

        switch (getSelectedUser.status) {
            case "SUCCESS":
                setSelectedUser(getSelectedUser.data);
                setInitialValues(getSelectedUser.data);
                setFormValues(getSelectedUser.data);
                setError("");
                break;

            case "USER_NOT_FOUND":
            case "UNKNOWN":
                console.log(
                    "Erro ao obter usuário. Redirecionando para Login."
                );

                setSuccess("");
                navigate("/Login");
                break;

            default:
                setError(
                    "Não foi possível obter o tipo de usuário. Tente novamente mais tarde."
                );

                setSuccess("");
                break;
        }
    };

    const handleCancel = () => {
        setFormValues(initialValues);
        setFieldErrors({});
        setError("");
        setSuccess("");
        setShowPassword(false);
    };

    const handleInputChange = (e: any) => {
        const { name, value } = e.target;

        setFieldErrors((prevErrors: any) => ({
            ...prevErrors,
            [name]: undefined,
        }));

        setFormValues((prevValues: any) => ({
            ...prevValues,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    const actionSave = async () => {
        try {
            const endpoint = `${API_BASE_URL}/userAuth/Editconfig`;

            const {
                usuario,
                email,
                senha,
                telefone,
                cnpj,
            } = formValues;

            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    usuario,
                    email,
                    senha,
                    telefone,
                    cnpj,
                }),
                credentials: "include",
            });

            const result = await response.json();

            setError("");
            setSuccess("");

            if (result.success) {
                setSuccess(result.message);
                handleGetSelectedUser();
            } else {
                setFieldErrors(result.errors || {});
                setError(result.message || "Erro ao salvar usuário.");
            }
        } catch (error) {
            setError("Erro ao salvar usuário.");
        }
    };

    const handleMaskedInputChange = (name: string, value: string) => {
        setFormValues((prevValues: any) => ({
            ...prevValues,
            [name]: value,
        }));

        setFieldErrors((prevErrors: any) => ({
            ...prevErrors,
            [name]: undefined,
        }));

        setError("");
        setSuccess("");
    };

    useEffect(() => {
        handleGetSelectedUser();
    }, []);

    return (
        <PanelLayout
            layoutTitle="Ace Schedules - Configurações"
            layoutIcon={appCalendarIcon}
        >
            <div className={configStyles["config-page"]}>
                <div className={configStyles["config-container"]}>

                    {/* =====================================
                        MENU LATERAL DO PERFIL
                    ====================================== */}

                    <aside className={configStyles["config-sidebar"]}>
                        <div className={configStyles["config-profile"]}>
                            <Avatar
                                className={configStyles["config-avatar"]}
                                label={getInitials(selectedUser?.usuario)}
                                shape="circle"
                                style={{
                                    backgroundColor: stringToColor(
                                        formValues.usuario || ""
                                    ),
                                }}
                            />

                            <h4 className={configStyles["config-profile-name"]}>
                                {selectedUser?.usuario || "Carregando..."}
                            </h4>
                        </div>

                        <nav className={configStyles["config-navigation"]}>
                            <a
                                className={configStyles["config-navigation-link"]}
                                href="#account-general"
                            >
                                Conta
                            </a>
                        </nav>
                    </aside>

                    {/* =====================================
                        CONTEÚDO PRINCIPAL
                    ====================================== */}

                    <main
                        id="account-general"
                        className={configStyles["config-content"]}
                    >
                        <div className={configStyles["config-content-header"]}>
                            <h2 className={configStyles["config-title"]}>
                                Configurações de conta
                            </h2>

                            <p className={configStyles["config-description"]}>
                                Gerencie suas informações pessoais e os dados
                                de acesso da sua conta.
                            </p>
                        </div>

                        {/* =====================================
                            FORMULÁRIO
                        ====================================== */}

                        <div className={configStyles["config-form"]}>

                            {/* NOME */}

                            <div className={configStyles["config-field"]}>
                                <label htmlFor="nomeConfig">
                                    Nome do Usuário:
                                </label>

                                <input
                                    type="text"
                                    name="usuario"
                                    id="nomeConfig"
                                    className={configStyles["config-input"]}
                                    placeholder="Insira o nome do usuário"
                                    value={formValues.usuario || ""}
                                    onChange={handleInputChange}
                                    required
                                />

                                {fieldErrors.usuario && (
                                    <Message
                                        severity="error"
                                        text={fieldErrors.usuario}
                                        className={configStyles["config-field-message"]}
                                    />
                                )}
                            </div>

                            {/* EMAIL */}

                            <div className={configStyles["config-field"]}>
                                <label htmlFor="emailConfig">
                                    Email:
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    id="emailConfig"
                                    className={configStyles["config-input"]}
                                    placeholder="Insira o email do usuário"
                                    value={formValues.email || ""}
                                    onChange={handleInputChange}
                                />

                                {fieldErrors.email && (
                                    <Message
                                        severity="error"
                                        text={fieldErrors.email}
                                        className={configStyles["config-field-message"]}
                                    />
                                )}
                            </div>

                            {/* SENHA */}

                            <div className={configStyles["config-field"]}>
                                <label htmlFor="senhaConfig">
                                    Mudar senha:
                                </label>

                                <div className={configStyles["config-password-wrapper"]}>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="senha"
                                        id="senhaConfig"
                                        className={configStyles["config-input"]}
                                        placeholder="Insira uma nova senha"
                                        value={formValues.senha || ""}
                                        onChange={handleInputChange}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className={configStyles["config-password-toggle"]}
                                        aria-label={
                                            showPassword
                                                ? "Ocultar senha"
                                                : "Mostrar senha"
                                        }
                                    >
                                        <i
                                            className={`pi ${showPassword
                                                    ? "pi-eye-slash"
                                                    : "pi-eye"
                                                }`}
                                        />
                                    </button>
                                </div>

                                {fieldErrors.senha && (
                                    <Message
                                        severity="error"
                                        text={fieldErrors.senha}
                                        className={configStyles["config-field-message"]}
                                    />
                                )}
                            </div>

                            {/* TELEFONE */}

                            <div className={configStyles["config-field"]}>
                                <label htmlFor="tellConfig">
                                    Contato:
                                </label>

                                <IMaskInput
                                    className={configStyles["config-input"]}
                                    mask="+{55} (00) 00000-0000"
                                    definitions={{
                                        "0": /[0-9]/,
                                    }}
                                    unmask={true}
                                    type="text"
                                    id="tellConfig"
                                    name="telefone"
                                    placeholder="Insira o telefone"
                                    value={formValues.telefone || ""}
                                    onAccept={(value: any) =>
                                        handleMaskedInputChange(
                                            "telefone",
                                            value
                                        )
                                    }
                                    required
                                />

                                {fieldErrors.telefone && (
                                    <Message
                                        severity="error"
                                        text={fieldErrors.telefone}
                                        className={configStyles["config-field-message"]}
                                    />
                                )}
                            </div>

                            {/* CNPJ */}

                            <div className={configStyles["config-field"]}>
                                <label htmlFor="cnpjConfig">
                                    CNPJ:
                                </label>

                                <IMaskInput
                                    mask="00.000.000/0000-00"
                                    definitions={{
                                        "0": /[0-9]/,
                                    }}
                                    unmask="typed"
                                    type="text"
                                    id="cnpjConfig"
                                    name="cnpj"
                                    placeholder="Insira o CNPJ"
                                    className={configStyles["config-input"]}
                                    value={formValues.cnpj || ""}
                                    onAccept={(value: any) =>
                                        handleMaskedInputChange(
                                            "cnpj",
                                            value
                                        )
                                    }
                                    required
                                />

                                {fieldErrors.cnpj && (
                                    <Message
                                        severity="error"
                                        text={fieldErrors.cnpj}
                                        className={configStyles["config-field-message"]}
                                    />
                                )}
                            </div>
                        </div>

                        {/* =====================================
                            MENSAGENS DE FEEDBACK
                        ====================================== */}

                        {(success || error) && (
                            <div className={configStyles["config-feedback"]}>
                                {success && (
                                    <Message
                                        severity="success"
                                        text={success}
                                        className={configStyles["config-feedback-message"]}
                                    />
                                )}

                                {error && (
                                    <Message
                                        severity="error"
                                        text={error}
                                        className={configStyles["config-feedback-message"]}
                                    />
                                )}
                            </div>
                        )}

                        {/* =====================================
                            AÇÕES
                        ====================================== */}

                        <div className={configStyles["config-actions"]}>
                            <button
                                type="button"
                                className={configStyles["config-save-button"]}
                                onClick={actionSave}
                            >
                                Salvar mudanças
                            </button>

                            <button
                                type="button"
                                className={configStyles["config-cancel-button"]}
                                onClick={handleCancel}
                            >
                                Remover mudanças
                            </button>
                        </div>
                    </main>
                </div>
            </div>
        </PanelLayout>
    );
};