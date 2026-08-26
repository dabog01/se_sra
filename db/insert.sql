USE SE_SRA;
GO


INSERT INTO UserAccount (Username, PasswordHash, FullName, Email)
VALUES (
  'admin',
  '<hash>',
  'Administrador',
  'admin@example.com'
);

INSERT INTO Disease (Code, Name, Description, SeverityLevel, IsActive)
VALUES
  ('R01', N'Resfriado común (Rinofaringitis viral)', NULL, 3, 1),
  ('R02', N'Influenza (Gripe estacional)', NULL, 2, 1),
  ('R03', N'COVID-19 (SARS-CoV-2)', NULL, 2, 1),
  ('R04', N'Faringitis viral', NULL, 3, 1),
  ('R05', N'Faringitis bacteriana (Amigdalitis estreptocócica)', NULL, 2, 1),
  ('R06', N'Laringitis viral', NULL, 3, 1),
  ('R07', N'Sinusitis bacteriana aguda', NULL, 2, 1),
  ('R08', N'Rinitis alérgica', NULL, 4, 1),
  ('R09', N'Crisis asmática (Exacerbación)', NULL, 2, 1),
  ('R10', N'Exacerbación de EPOC', NULL, 2, 1),
  ('R11', N'Neumonía bacteriana (típica)', NULL, 1, 1),
  ('R12', N'Neumonía viral (atípica)', NULL, 2, 1),
  ('R13', N'Bronquitis aguda', NULL, 3, 1),
  ('R14', N'Bronquiolitis (lactante)', NULL, 2, 1),
  ('R15', N'Tos ferina (Coqueluche)', NULL, 2, 1),
  ('R16', N'Tuberculosis pulmonar activa', NULL, 2, 1),
  ('R17', N'Embolia pulmonar (TEP)', NULL, 1, 1),
  ('R18', N'Neumotórax', NULL, 1, 1),
  ('R19', N'Edema agudo de pulmón cardiogénico', NULL, 1, 1),
  ('R20', N'Difteria respiratoria', NULL, 1, 1),
  ('R21', N'Epiglotitis aguda', NULL, 1, 1),
  ('R22', N'Laringotraqueítis (Crup)', NULL, 2, 1),
  ('R23', N'Aspiración de cuerpo extraño', NULL, 1, 1),
  ('R24', N'Síndrome de hiperventilación por ansiedad', NULL, 3, 1),
  ('R25', N'Síndrome Respiratorio Agudo Severo (emergente)', NULL, 1, 1);
