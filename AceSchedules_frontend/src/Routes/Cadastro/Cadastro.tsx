import { ChangeEvent, useState } from 'react';

import { handleAlert, ResponsePopup } from '../../Core/Components/Pop-ups/ResponsePopup.tsx';
import { RegisterUserAction } from '../../Core/Actions/RegisterUserAction.ts';
import { registerFormSchema } from '../../Core/Lib/Utils/AuthFormSchema.ts';
import { DefineApp } from '../../Core/Components/Utils/DefineApp.tsx';
import { AuthForm } from '../../Core/Components/Forms/AuthForm.tsx';

import authStyles from "../../Core/Css/Owned/Auth.module.css";
import etpcLogo from '../../assets/img/Logo_etpc.png';
import appIcon from '../../assets/icons/user-circle-solid.svg';

export const Cadastro = () => {
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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

        setFormErrors({});

        const regRes = await RegisterUserAction.execute(formData)

        const message = regRes.data;

        switch (regRes.status) {
            case 'SUCCESS':
                setSuccess(message);
                setError('');
                break;

            case 'EMAIL_ALREADY_EXISTS':
                setError(message);
                setSuccess('');
                break;

            case 'UNKNOWN':
                setError(message);
                setSuccess('');
                break;

            default:
                setError('Não foi possível fazer login no momento. Tente novamente mais tarde.');
                setSuccess('');
                break;
        }

        setTimeout(() => {
            handleAlert();
        }, 50);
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

            <ResponsePopup
                type={error ? 'error' : 'success'}
                redirectLink={error ? '/' : '/Login'}
                title={error ? 'Erro' : 'Pronto!'}
                description={error || success}
            />
        </DefineApp>
    );
};
