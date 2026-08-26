import { getPool } from '../src/config/db';

async function run() {
  console.log('Creating KB tables...');
  const pool = await getPool();

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='InferenceRule' and xtype='U')
    CREATE TABLE InferenceRule (
        RuleCode VARCHAR(20) PRIMARY KEY,
        Name NVARCHAR(200) NOT NULL,
        Priority TINYINT NOT NULL,
        MatchesFunction NVARCHAR(MAX) NOT NULL,
        Conclusion NVARCHAR(200) NOT NULL,
        RecommendationsJson NVARCHAR(MAX) NOT NULL
    );

    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='QuestionNode' and xtype='U')
    CREATE TABLE QuestionNode (
        NodeId INT PRIMARY KEY,
        QuestionText NVARCHAR(500) NOT NULL,
        FactKey VARCHAR(50) NOT NULL,
        NodeType VARCHAR(20) NOT NULL,
        NumericThreshold FLOAT NULL,
        YesNextNodeId INT NULL,
        NoNextNodeId INT NULL,
        AboveNextNodeId INT NULL,
        BelowNextNodeId INT NULL,
        IsDiagnoseYes BIT NOT NULL DEFAULT 0,
        IsDiagnoseNo BIT NOT NULL DEFAULT 0,
        IsDiagnoseAbove BIT NOT NULL DEFAULT 0,
        IsDiagnoseBelow BIT NOT NULL DEFAULT 0
    );
  `);
  console.log('Tables created successfully.');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
