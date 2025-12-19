import { prisma } from "../../../../lib/db";
import { comparePasswords, generateToken } from "../../../../lib/auth";

export async function POST(req: Request) {
  const {email, password} = await req.json();

  const user = await prisma.user.findUnique({ where: { email } });
  if(!user) return new Response('Unaunthorized', { status: 401 });

  const valid = await comparePasswords(password, user.password);
  if(!valid) return new Response('Unaunthorized', { status: 401 });

  const token = generateToken(user.id);
  return Response.json({ token });
}
