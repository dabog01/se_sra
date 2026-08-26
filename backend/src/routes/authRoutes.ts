import { Router } from 'express';
import { loginUser } from '../services/authService';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body as {
      username?: string;
      password?: string;
    };

    if (!username || !password) {
      return res.status(400).json({
        message: 'Debes enviar username y password',
      });
    }

    const result = await loginUser(username, password);

    if (!result) {
      return res.status(401).json({
        message: 'Credenciales inválidas',
      });
    }

    return res.json(result);
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
