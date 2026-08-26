import { getPool, sql } from '../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  userId: number;
  username: string;
  fullName: string | null;
}

export interface LoginResult {
  token: string;
  user: AuthUser;
}

/**
 * Autentica al usuario contra la tabla UserAccount y genera un JWT.
 */
export async function loginUser(
  username: string,
  password: string
): Promise<LoginResult | null> {
  const pool = await getPool();

  const result = await pool
    .request()
    .input('Username', sql.NVarChar(100), username)
    .query(`
      SELECT UserId, Username, PasswordHash, FullName
      FROM UserAccount
      WHERE Username = @Username;
    `);

  if (result.recordset.length === 0) {
    return null;
  }

  const row = result.recordset[0];

  const passwordHash = row.PasswordHash as string;
  const valid = await bcrypt.compare(password, passwordHash);

  if (!valid) {
    return null;
  }

  const payload = {
    userId: row.UserId as number,
    username: row.Username as string,
  };

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET no configurado');
  }

  const token = jwt.sign(payload, secret, { expiresIn: '8h' });

  return {
    token,
    user: {
      userId: row.UserId as number,
      username: row.Username as string,
      fullName: row.FullName ?? null,
    },
  };
}
