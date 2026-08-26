import { Router, Request, Response } from 'express';
import { getPool } from '../config/db';

const router = Router();

router.get('/tree', async (req: Request, res: Response) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM QuestionNode');
    const nodes = result.recordset;

    if (!nodes || nodes.length === 0) {
      return res.status(404).json({ message: 'No tree found in knowledge base.' });
    }

    // Convert to map for easy access
    const nodeMap = new Map();
    for (const node of nodes) {
      // Reconstruir objeto base
      nodeMap.set(node.NodeId, {
        question: node.QuestionText,
        factKey: node.FactKey,
        type: node.NodeType,
        threshold: node.NumericThreshold,
      });
    }

    // Segunda pasada para armar las referencias
    for (const node of nodes) {
      const obj = nodeMap.get(node.NodeId);

      if (node.NodeType === 'boolean') {
        if (node.IsDiagnoseYes) {
          obj.yesNext = 'DIAGNOSE';
        } else if (node.YesNextNodeId) {
          obj.yesNext = nodeMap.get(node.YesNextNodeId);
        }

        if (node.IsDiagnoseNo) {
          obj.noNext = 'DIAGNOSE';
        } else if (node.NoNextNodeId) {
          obj.noNext = nodeMap.get(node.NoNextNodeId);
        }
      } else if (node.NodeType === 'temperature') {
        if (node.IsDiagnoseAbove) {
          obj.aboveNext = 'DIAGNOSE';
        } else if (node.AboveNextNodeId) {
          obj.aboveNext = nodeMap.get(node.AboveNextNodeId);
        }

        if (node.IsDiagnoseBelow) {
          obj.belowNext = 'DIAGNOSE';
        } else if (node.BelowNextNodeId) {
          obj.belowNext = nodeMap.get(node.BelowNextNodeId);
        }
      }
    }

    // La raíz siempre es el nodo 1 según nuestro script de migración
    const rootNode = nodeMap.get(1);
    res.json(rootNode);

  } catch (err) {
    console.error('Error fetching knowledge tree:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
