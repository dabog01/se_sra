import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUserPayload {
  userId: number;
  username: string;
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
}

export function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers['authorization'];

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Falta el token (Authorization: Bearer ...)',
    });
  }

  const token = header.slice('Bearer '.length).trim();
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error('JWT_SECRET no configurado');
    return res
      .status(500)
      .json({ message: 'JWT no configurado en el servidor' });
  }

  try {
    const decoded = jwt.verify(token, secret) as AuthUserPayload;
    req.user = decoded;
    return next();
  } catch (error) {
    console.error('JWT error:', error);
    return res
      .status(401)
      .json({ message: 'Token inválido o expirado' });
  }
}
