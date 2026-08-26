import { Router } from 'express';
import type { Facts } from '../domain/expertSystem';
import {
  runDiagnosisAndPersist,
  getHistoryByUser,
  getHistoryDetail,
} from '../services/diagnosisService';
import {
  authMiddleware,
  type AuthRequest,
} from '../middleware/authMiddleware';

const router = Router();

// Todas las rutas de diagnóstico requieren login
router.use(authMiddleware);

// POST /api/diagnosis
router.post('/', async (req, res) => {
  try {
    const authReq = req as AuthRequest;
    const userId = authReq.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'No autenticado' });
    }

    console.log('/api/diagnosis BODY:', req.body);

    const body = req.body ?? {};
    let facts: Facts | undefined;

    // Caso 1: { "facts": { ... } }
    if (body.facts && typeof body.facts === 'object') {
      facts = body.facts as Facts;
    } else {
      // Caso 2: hechos sueltos
      if (
        'fiebreAlta' in body ||
        'sintomasNasales' in body ||
        'pruritoNasal' in body ||
        'pruritoOcular' in body
      ) {
        facts = body as Facts;
      }
    }

    if (!facts) {
      return res.status(400).json({
        message:
          'Debes enviar los hechos del paciente en "facts" o al tope del body',
        example: {
          facts: {
            fiebreAlta: 38.5,
            sintomasNasales: true,
            pruritoNasal: true,
            pruritoOcular: true,
          },
        },
      });
    }

    const result = await runDiagnosisAndPersist(facts, userId);
    return res.json(result);
  } catch (error) {
    console.error('Diagnosis error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/diagnosis/history
router.get('/history', async (req, res) => {
  try {
    const authReq = req as AuthRequest;
    const userId = authReq.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'No autenticado' });
    }

    const history = await getHistoryByUser(userId);
    return res.json(history);
  } catch (error) {
    console.error('History error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/diagnosis/history/:id
router.get('/history/:id', async (req, res) => {
  try {
    const authReq = req as AuthRequest;
    const userId = authReq.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'No autenticado' });
    }

    const consultationId = Number(req.params.id);

    if (Number.isNaN(consultationId)) {
      return res
        .status(400)
        .json({ message: 'Id de consulta inválido' });
    }

    const detail = await getHistoryDetail(consultationId, userId);

    if (!detail) {
      return res
        .status(404)
        .json({ message: 'Consulta no encontrada' });
    }

    return res.json(detail);
  } catch (error) {
    console.error('History detail error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
