import { getPool } from '../src/config/db';
import { rules } from '../src/core/rules';

async function run() {
  console.log('Starting rules migration to DB...');
  const pool = await getPool();

  // Borrar reglas existentes
  await pool.request().query('DELETE FROM InferenceRule');

  // Insertar cada regla
  for (const rule of rules) {
    const fnStr = rule.matches.toString();
    const recommendationsJson = JSON.stringify(rule.recommendations || []);
    
    await pool.request()
      .input('RuleCode', rule.id)
      .input('Name', rule.name)
      .input('Priority', rule.priority)
      .input('MatchesFunction', fnStr)
      .input('Conclusion', rule.conclusion)
      .input('RecommendationsJson', recommendationsJson)
      .query(`
        INSERT INTO InferenceRule (RuleCode, Name, Priority, MatchesFunction, Conclusion, RecommendationsJson)
        VALUES (@RuleCode, @Name, @Priority, @MatchesFunction, @Conclusion, @RecommendationsJson)
      `);
      
    console.log(`Inserted rule ${rule.id}`);
  }

  console.log('Rules migration complete.');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
