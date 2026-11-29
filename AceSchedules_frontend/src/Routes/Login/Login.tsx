import { ChangeEvent, useRef, useState } from 'react';

import { authFormSchema } from '../../Core/Lib/Utils/AuthFormSchema.ts';
import { AuthUserAction } from '../../Core/Actions/AuthUserAction.ts';
import { DefineApp } from '../../Core/Components/Utils/DefineApp.tsx';
import { AuthForm } from '../../Core/Components/Forms/AuthForm.tsx';
import { useNavigate } from 'react-router-dom';
import { Toast } from 'primereact/toast';

import appUserIcon from '../../assets/icons/user-circle-solid.svg';
import authStyles from "../../Core/Css/Owned/Auth.module.css";
import etpcLogo from '../../assets/img/Logo_etpc.png';

export const Login = () => {
    const toast = useRef<Toast>(null);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        senha: "",
        usertype: "Empresa"
    });

    const [formErrors, setFormErrors] = useState({});

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const formResult = authFormSchema.safeParse(formData);

        if (!formResult.success) {
            const fieldErrors = formResult.error.flatten().fieldErrors;
            setFormErrors(fieldErrors);
            return;
        }

        const toastOptions = {
            life: 2000,
            closable: false,
        };

        setFormErrors({});

        const authRes = await AuthUserAction.execute(formData);

        const message = authRes.data;

        switch (authRes.status) {
            case 'SUCCESS':
                toast.current?.show({
                    severity: 'success',
                    summary: 'Pronto!',
                    detail: message,
                    ...toastOptions
                });
                setTimeout(() => {
                    navigate('/Painel');
                }, 2000)
                break;

            case 'EMAIL_NOT_FOUND':
                toast.current?.show({
                    severity: 'warn',
                    summary: 'Email não encontrado',
                    detail: message,
                    ...toastOptions
                });
                break;

            case 'UNKNOWN':
                toast.current?.show({
                    severity: 'error',
                    summary: 'Desconhecido',
                    detail: message,
                    ...toastOptions
                });
                break;

            default:
                toast.current?.show({
                    severity: 'error',
                    summary: 'Não foi possível fazer login no momento. Tente novamente mais tarde.',
                    detail: message,
                    ...toastOptions
                });
                break;
        }
    };

    return (
        <DefineApp appTitle="Ace Schedules - Login" appIcon={appUserIcon} bodyStyle={authStyles.AuthBody}>
            <div className={`${authStyles.logoETPC} lg:!max-w-[21%] lg:!ml-[78%] sm:!max-w-[45%] sm:!ml-[55%]`}>
                <img src={etpcLogo} className="animate-[2s_showUp_ease-in] transition-all" alt="Logo ETPC" />
            </div>

            <AuthForm
                formId="Login"
                formAction={handleSubmit}
                formBttTitle="Entrar"
                formMethod="POST"
                emailAction={(e: ChangeEvent<HTMLInputElement>) =>
                    setFormData(prev => ({
                        ...prev,
                        email: e.target.value
                    }))
                }
                senhaAction={(e: ChangeEvent<HTMLInputElement>) =>
                    setFormData(prev => ({
                        ...prev,
                        senha: e.target.value
                    }))
                }
                typeAction={(e: ChangeEvent<HTMLSelectElement>) =>
                    setFormData(prev => ({
                        ...prev,
                        usertype: e.target.value
                    }))
                }
                authFormErrors={formErrors}
            />

            <Toast ref={toast} position='bottom-right' />
        </DefineApp>
    );
};
