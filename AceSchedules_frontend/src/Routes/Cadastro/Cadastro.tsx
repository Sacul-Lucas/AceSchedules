import { ChangeEvent, useRef, useState } from 'react';

import { RegisterUserAction } from '../../Core/Actions/RegisterUserAction.ts';
import { registerFormSchema } from '../../Core/Lib/Utils/AuthFormSchema.ts';
import { DefineApp } from '../../Core/Components/Utils/DefineApp.tsx';
import { AuthForm } from '../../Core/Components/Forms/AuthForm.tsx';
import { useNavigate } from 'react-router-dom';
import { Toast } from 'primereact/toast';

import authStyles from "../../Core/Css/Owned/Auth.module.css";
import etpcLogo from '../../assets/img/Logo_etpc.png';
import appIcon from '../../assets/icons/user-circle-solid.svg';

export const Cadastro = () => {
    const toast = useRef<Toast>(null);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        usuario: "",
        telefone: "",
        cnpj: "",
        email: "",
        senha: "",
        usertype: "Empresa"
    });

    const [formErrors, setFormErrors] = useState({});

    const handleSubmit = async (e: { preventDefault: () => void; }) => {
        e.preventDefault();

        const formResult = registerFormSchema.safeParse(formData);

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

        const regRes = await RegisterUserAction.execute(formData)

        const message = regRes.data;

        switch (regRes.status) {
            case 'SUCCESS':
                toast.current?.show({
                    severity: 'success',
                    summary: 'Pronto!',
                    detail: message,
                    ...toastOptions
                });
                setTimeout(() => {
                    navigate('/Login');
                }, 2000)
                break;

            case 'EMAIL_ALREADY_EXISTS':
                toast.current?.show({
                    severity: 'warn',
                    summary: 'Email existente',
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
                    summary: 'Não foi possível fazer o cadastro de usuário no momento. Tente novamente mais tarde.',
                    detail: message,
                    ...toastOptions
                });
                break;
        }
    };

    return (
        <DefineApp appIcon={appIcon} appTitle='Ace Schedules - Cadastro' bodyStyle={authStyles.AuthBody}>
            <div className={`${authStyles.logoETPC} lg:!max-w-[21%] lg:!ml-[78%] sm:!max-w-[45%] sm:!ml-[55%]`}>
                <img src={etpcLogo} className="animate-[2s_showUp_ease-in] transition-all" alt="Logo ETPC" />
            </div>

            <AuthForm
                formId={'Cadastro'}
                formAction={handleSubmit}
                formBttTitle={'Criar conta'}
                formMethod={'POST'}
                userAction={(e: ChangeEvent<HTMLInputElement>) =>
                    setFormData(prev => ({
                        ...prev,
                        usuario: e.target.value
                    }))
                }
                telAction={(e: ChangeEvent<HTMLInputElement>) =>
                    setFormData(prev => ({
                        ...prev,
                        telefone: e.target.value
                    }))
                }
                cnpjAction={(e: ChangeEvent<HTMLInputElement>) =>
                    setFormData(prev => ({
                        ...prev,
                        cnpj: e.target.value
                    }))
                }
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
