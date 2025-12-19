import { prisma } from "../../../../lib/db";
import { comparePasswords, generateToken } from "../../../../lib/auth";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha obrigatória"),
});

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());

    const user = await prisma.user.findUnique({
      where: { email: body.email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
      },
    });

    if (!user) {
      return Response.json(
        { message: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    const validPassword = await comparePasswords(
      body.password,
      user.password
    );

    if (!validPassword) {
      return Response.json(
        { message: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    const token = generateToken(user.id);

    return Response.json(
      {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 200 }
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
