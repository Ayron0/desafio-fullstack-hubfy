import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";


const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z
    .string()
    .min(8, "Senha deve ter no mínimo 8 caracteres"),
});

export async function POST(req: Request) {
  try {
    const body = registerSchema.parse(await req.json());

    // Verifica se o email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      return Response.json(
        { message: "Email já cadastrado" },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: await hashPassword(body.password),
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return Response.json(
      {
        message: "Usuário criado com sucesso",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        {
          message: "Erro de validação",
          errors: error.issues,
        },
        { status: 400 }
      );
    }

    return Response.json(
      { message: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
