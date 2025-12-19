import jwt, { JwtPayload } from 'jsonwebtoken';

interface AuthPayload extends JwtPayload {
  id: number;
}

export function authenticate(req: Request) {
  const authHeader = req.headers.get('authorization');

  if (!authHeader) {
    return new Response('Token não fornecido', { status: 401 });
  }

  const [type, token] = authHeader.split(' ');

  if (type !== 'Bearer' || !token) {
    return new Response('Formato de token inválido', { status: 401 });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as AuthPayload;

    return { userId: decoded.id };
  } catch {
    return new Response('Token inválido ou expirado', { status: 401 });
  }
}
