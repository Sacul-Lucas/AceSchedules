import { z } from "zod"

const passwordValidation = z
    .string()
    .min(8, {
      message: "A senha deve possuir ao menos 8 caracteres",
    })
    .regex(/[a-z]/, {
      message: "A senha deve conter pelo menos uma letra minúscula",
    })
    .regex(/[A-Z]/, {
      message: "A senha deve conter pelo menos uma letra maiúscula",
    })
    .regex(/[0-9]/, {
      message: "A senha deve conter pelo menos um número",
    })
    .regex(/[^a-zA-Z0-9]/, {
      message: "A senha deve conter pelo menos um caractere especial",
    });

const loginFieldSchema = z
  .string()
  .min(2, {
    message: "Insira um email ou nome de usuário válido",
  })
  .refine((value) => {
    // verifica se é email
    const isEmail = z.email().safeParse(value).success;

    // verifica se é username
    const isUsername =
      value.length >= 2 &&
      value.length <= 50 &&
      /^[a-zA-Z0-9_]+$/.test(value);

    return isEmail || isUsername;
  }, {
    message: "Insira um email ou nome de usuário válido",
  });

export const authFormSchema = z.object({
    email: loginFieldSchema,
    senha: passwordValidation,

    usertype: z
        .string()
        .min(4, {
          message: "Tipo de usuário deve possuir ao menos 4 caracteres",
        })
        .optional()
        .or(z.literal(""))
});

export const registerFormSchema = z.object({
    usuario: z
        .string()
        .min(2, {
            message: "Nome de usuário deve possuir ao menos 2 caracteres",
        })
        .max(50, {
            message: "Nome de usuário não pode ter mais de 50 caracteres",
        }),

    telefone: z
        .string()
        .min(15, {
            message: "Telefone inválido",
        }),

    cnpj: z
        .string()
        .min(18, {
            message: "CNPJ inválido",
        }),

    email: z
        .email("O email inserido é inválido")
        .min(12, {
            message: "Email deve possuir ao menos 12 caracteres",
        }),

    senha: passwordValidation,

    usertype: z
        .string()
        .min(4, {
            message: "Tipo de usuário deve possuir ao menos 4 caracteres",
        })
});