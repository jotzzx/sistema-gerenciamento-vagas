const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "..", "vagas.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS vagas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao_cargo TEXT NOT NULL,
    requisitos_obrigatorios TEXT NOT NULL,
    requisitos_desejaveis TEXT DEFAULT '',
    remuneracao REAL NOT NULL CHECK (remuneracao >= 0),
    beneficios TEXT DEFAULT '',
    local_trabalho TEXT NOT NULL,
    preenchida INTEGER NOT NULL DEFAULT 0 CHECK (preenchida IN (0, 1)),
    criada_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizada_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
