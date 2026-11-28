import { ChangeEvent, useState } from 'react';

import { ResponsePopup, handleAlert } from '../../Core/Components/Pop-ups/ResponsePopup.tsx';
import { authFormSchema } from '../../Core/Lib/Utils/AuthFormSchema.ts';
import { AuthUserAction } from '../../Core/Actions/AuthUserAction.ts';
import { DefineApp } from '../../Core/Components/Utils/DefineApp.tsx';
import { AuthForm } from '../../Core/Components/Forms/AuthForm.tsx';

import appUserIcon from '../../assets/icons/user-circle-solid.svg';
import authStyles from "../../Core/Css/Owned/Auth.module.css";
import etpcLogo from '../../assets/img/Logo_etpc.png';

export const Login = () => {
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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

        setFormErrors({});

        const authRes = await AuthUserAction.execute(formData);

        const message = authRes.data;

        switch (authRes.status) {
            case 'SUCCESS':
                setSuccess(message);
                setError('');
                break;

            case 'EMAIL_NOT_FOUND':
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

            <ResponsePopup
                type={error ? 'error' : 'success'}
                redirectLink={error ? '/Login' : '/Painel'}
                title={error ? 'Erro' : 'Pronto!'}
                description={error || success}
            />
        </DefineApp>
    );
};
