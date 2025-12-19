import { prisma } from "../../../../lib/db";
import { hashPassword } from "../../../../lib/auth";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export async function POST(req: Request) {
  const body = schema.parse(await req.json());

  const user = await prisma.user.create({
    data: {
      email: body.email,
      password: await hashPassword(body.password),
    },
  });

  return Response.json(user);
}