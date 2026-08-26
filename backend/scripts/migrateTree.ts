import { getPool } from '../src/config/db';
import { decisionTree } from './decisionTreeData';

let idCounter = 1;

async function run() {
  console.log('Starting tree migration to DB...');
  const pool = await getPool();

  // Borrar tabla
  await pool.request().query('DELETE FROM QuestionNode');

  const nodesMap = new Map<any, number>(); // mapea refencias de objetos a NodeId
  const flattened: any[] = [];

  // 1. Aplanar el árbol y asignar IDs
  function traverse(node: any): number {
    if (nodesMap.has(node)) {
      return nodesMap.get(node)!;
    }

    const currentId = idCounter++;
    nodesMap.set(node, currentId);

    const dbNode = {
      NodeId: currentId,
      QuestionText: node.question,
      FactKey: node.factKey,
      NodeType: node.type,
      NumericThreshold: node.threshold ?? null,
      YesNextNodeId: null as number | null,
      NoNextNodeId: null as number | null,
      AboveNextNodeId: null as number | null,
      BelowNextNodeId: null as number | null,
      IsDiagnoseYes: 0,
      IsDiagnoseNo: 0,
      IsDiagnoseAbove: 0,
      IsDiagnoseBelow: 0,
    };
    flattened.push(dbNode);

    // Boolean links
    if (node.yesNext) {
      if (node.yesNext === 'DIAGNOSE') {
        dbNode.IsDiagnoseYes = 1;
      } else {
        dbNode.YesNextNodeId = traverse(node.yesNext);
      }
    }
    if (node.noNext) {
      if (node.noNext === 'DIAGNOSE') {
        dbNode.IsDiagnoseNo = 1;
      } else {
        dbNode.NoNextNodeId = traverse(node.noNext);
      }
    }

    // Temperature links
    if (node.aboveNext) {
      if (node.aboveNext === 'DIAGNOSE') {
        dbNode.IsDiagnoseAbove = 1;
      } else {
        dbNode.AboveNextNodeId = traverse(node.aboveNext);
      }
    }
    if (node.belowNext) {
      if (node.belowNext === 'DIAGNOSE') {
        dbNode.IsDiagnoseBelow = 1;
      } else {
        dbNode.BelowNextNodeId = traverse(node.belowNext);
      }
    }

    return currentId;
  }

  // Empieza por la raíz
  traverse(decisionTree);

  // 2. Insertar todos los nodos
  for (const node of flattened) {
    await pool.request()
      .input('NodeId', node.NodeId)
      .input('QuestionText', node.QuestionText)
      .input('FactKey', node.FactKey)
      .input('NodeType', node.NodeType)
      .input('NumericThreshold', node.NumericThreshold)
      .input('YesNextNodeId', node.YesNextNodeId)
      .input('NoNextNodeId', node.NoNextNodeId)
      .input('AboveNextNodeId', node.AboveNextNodeId)
      .input('BelowNextNodeId', node.BelowNextNodeId)
      .input('IsDiagnoseYes', node.IsDiagnoseYes)
      .input('IsDiagnoseNo', node.IsDiagnoseNo)
      .input('IsDiagnoseAbove', node.IsDiagnoseAbove)
      .input('IsDiagnoseBelow', node.IsDiagnoseBelow)
      .query(`
        INSERT INTO QuestionNode (
          NodeId, QuestionText, FactKey, NodeType, NumericThreshold,
          YesNextNodeId, NoNextNodeId, AboveNextNodeId, BelowNextNodeId,
          IsDiagnoseYes, IsDiagnoseNo, IsDiagnoseAbove, IsDiagnoseBelow
        ) VALUES (
          @NodeId, @QuestionText, @FactKey, @NodeType, @NumericThreshold,
          @YesNextNodeId, @NoNextNodeId, @AboveNextNodeId, @BelowNextNodeId,
          @IsDiagnoseYes, @IsDiagnoseNo, @IsDiagnoseAbove, @IsDiagnoseBelow
        )
      `);
      console.log(`Inserted Node ${node.NodeId}: ${node.QuestionText}`);
  }

  console.log(`Tree migration complete. ${flattened.length} nodes inserted.`);
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
