-- 1. Crear BD (si ya existe, salta estas 3 primeras instrucciones)
CREATE DATABASE SE_SRA;

GO USE SE_SRA;

GO
-- 2. Crear login y usuario de BD (ajusta password si quieres, pero actualiza el .env)
CREATE LOGIN se_sra_user
WITH
    PASSWORD = 'SuperStrongPwd123',
    CHECK_POLICY = OFF;

GO CREATE USER se_sra_user FOR LOGIN se_sra_user;

ALTER ROLE db_owner ADD MEMBER se_sra_user;

GO
------------------------------------------------------------
-- 3. Tablas que realmente usa el backend actual
------------------------------------------------------------
-- User
CREATE TABLE
    UserAccount (
        UserId INT IDENTITY PRIMARY KEY,
        Username NVARCHAR (100) NOT NULL UNIQUE,
        PasswordHash NVARCHAR (255) NOT NULL,
        FullName NVARCHAR (200) NULL,
        Email NVARCHAR (200) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME ()
    );

-- Enfermedades (catálogo)
CREATE TABLE
    Disease (
        DiseaseId INT IDENTITY PRIMARY KEY,
        Code VARCHAR(20) NOT NULL UNIQUE, -- R01, R02, ...
        Name NVARCHAR (200) NOT NULL, -- Nombre que viene de rules.ts
        Description NVARCHAR (1000) NULL,
        SeverityLevel TINYINT NOT NULL, -- 1 = crítico ... 4 = leve
        IsActive BIT NOT NULL DEFAULT 1
    );

------------------------------------------------------------
-- Base de Conocimientos (Knowledge Base)
------------------------------------------------------------

-- Reglas de Inferencia (Inference Rules)
CREATE TABLE
    InferenceRule (
        RuleCode VARCHAR(20) PRIMARY KEY, -- R01, R02
        Name NVARCHAR(200) NOT NULL,
        Priority TINYINT NOT NULL,
        MatchesFunction NVARCHAR(MAX) NOT NULL, -- Código JS de la función (f) => ...
        Conclusion NVARCHAR(200) NOT NULL,
        RecommendationsJson NVARCHAR(MAX) NOT NULL -- Array JSON de recomendaciones
    );

-- Árbol de Decisiones (Decision Tree Nodes)
CREATE TABLE
    QuestionNode (
        NodeId INT PRIMARY KEY,
        QuestionText NVARCHAR(500) NOT NULL,
        FactKey VARCHAR(50) NOT NULL,
        NodeType VARCHAR(20) NOT NULL, -- 'boolean' or 'temperature'
        NumericThreshold FLOAT NULL,
        
        -- Relaciones (Árbol)
        -- Usamos IDs o strings especiales como 'DIAGNOSE'
        YesNextNodeId INT NULL,
        NoNextNodeId INT NULL,
        AboveNextNodeId INT NULL,
        BelowNextNodeId INT NULL,
        
        -- Si es terminal
        IsDiagnoseYes BIT NOT NULL DEFAULT 0,
        IsDiagnoseNo BIT NOT NULL DEFAULT 0,
        IsDiagnoseAbove BIT NOT NULL DEFAULT 0,
        IsDiagnoseBelow BIT NOT NULL DEFAULT 0
    );

-- Consultas realizadas por el sistema experto
CREATE TABLE
    Consultation (
        ConsultationId INT IDENTITY PRIMARY KEY,
        UserId INT NOT NULL, -- FK a UserAccount(UserId)
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME (),
        PatientIdentifier NVARCHAR (100) NULL,
        AgeYears INT NULL,
        Sex CHAR(1) NULL,
        Notes NVARCHAR (1000) NULL,
        CONSTRAINT FK_Consultation_UserAccount FOREIGN KEY (UserId) REFERENCES UserAccount (UserId)
    );

-- Hechos (facts) de cada consulta
CREATE TABLE
    FactRecord (
        FactRecordId INT IDENTITY PRIMARY KEY,
        ConsultationId INT NOT NULL,
        FactKey VARCHAR(50) NOT NULL,
        BooleanValue BIT NULL,
        NumericValue FLOAT NULL,
        CONSTRAINT FK_FactRecord_Consultation FOREIGN KEY (ConsultationId) REFERENCES Consultation (ConsultationId)
    );

-- Resultados de diagnóstico de cada consulta (TOP 5)
CREATE TABLE
    DiagnosisResult (
        DiagnosisResultId INT IDENTITY PRIMARY KEY,
        ConsultationId INT NOT NULL,
        DiseaseCode VARCHAR(20) NOT NULL, -- coincide con Disease.Code y Rule.id
        DiseaseName NVARCHAR (200) NOT NULL, -- copia del texto en rules.ts
        Probability FLOAT NOT NULL, -- porcentaje 0–100
        RuleCode VARCHAR(20) NULL, -- id de la regla (R01, etc)
        RankOrder TINYINT NOT NULL, -- 1 = más probable
        CONSTRAINT FK_DiagnosisResult_Consultation FOREIGN KEY (ConsultationId) REFERENCES Consultation (ConsultationId)
    );