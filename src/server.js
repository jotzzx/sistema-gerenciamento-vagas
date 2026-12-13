const express = require("express");
const path = require("path");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

function validarVaga(dados) {
  const obrigatorios = [
    "descricao_cargo",
    "requisitos_obrigatorios",
    "remuneracao",
    "local_trabalho"
  ];

  for (const campo of obrigatorios) {
    if (dados[campo] === undefined || dados[campo] === null || String(dados[campo]).trim() === "") {
      return `O campo "${campo}" é obrigatório.`;
    }
  }

  const remuneracao = Number(dados.remuneracao);
  if (!Number.isFinite(remuneracao) || remuneracao < 0) {
    return "A remuneração deve ser um número válido e não negativo.";
  }

  if (dados.preenchida !== undefined &&
      ![true, false, 0, 1, "0", "1"].includes(dados.preenchida)) {
    return 'O campo "preenchida" deve ser verdadeiro ou falso.';
  }

  return null;
}

function formatarVaga(vaga) {
  return { ...vaga, preenchida: Boolean(vaga.preenchida) };
}

// RF04 - Listar todas as vagas
app.get("/api/vagas", (req, res) => {
  const vagas = db.prepare("SELECT * FROM vagas ORDER BY criada_em DESC, id DESC").all();
  res.json(vagas.map(formatarVaga));
});

// Consultar uma vaga pelo identificador
app.get("/api/vagas/:id", (req, res) => {
  const vaga = db.prepare("SELECT * FROM vagas WHERE id = ?").get(req.params.id);
  if (!vaga) return res.status(404).json({ erro: "Vaga não encontrada." });
  res.json(formatarVaga(vaga));
});

// RF01 - Cadastrar uma vaga
app.post("/api/vagas", (req, res) => {
  const erro = validarVaga(req.body);
  if (erro) return res.status(400).json({ erro });

  const dados = req.body;
  const resultado = db.prepare(`
    INSERT INTO vagas (
      descricao_cargo, requisitos_obrigatorios, requisitos_desejaveis,
      remuneracao, beneficios, local_trabalho, preenchida
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(dados.descricao_cargo).trim(),
    String(dados.requisitos_obrigatorios).trim(),
    String(dados.requisitos_desejaveis || "").trim(),
    Number(dados.remuneracao),
    String(dados.beneficios || "").trim(),
    String(dados.local_trabalho).trim(),
    dados.preenchida ? 1 : 0
  );

  const novaVaga = db.prepare("SELECT * FROM vagas WHERE id = ?").get(resultado.lastInsertRowid);
  res.status(201).json(formatarVaga(novaVaga));
});

// RF02 - Atualizar dados e situação da vaga
app.put("/api/vagas/:id", (req, res) => {
  const existente = db.prepare("SELECT * FROM vagas WHERE id = ?").get(req.params.id);
  if (!existente) return res.status(404).json({ erro: "Vaga não encontrada." });

  const dados = { ...existente, ...req.body };
  const erro = validarVaga(dados);
  if (erro) return res.status(400).json({ erro });

  db.prepare(`
    UPDATE vagas SET
      descricao_cargo = ?,
      requisitos_obrigatorios = ?,
      requisitos_desejaveis = ?,
      remuneracao = ?,
      beneficios = ?,
      local_trabalho = ?,
      preenchida = ?,
      atualizada_em = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    String(dados.descricao_cargo).trim(),
    String(dados.requisitos_obrigatorios).trim(),
    String(dados.requisitos_desejaveis || "").trim(),
    Number(dados.remuneracao),
    String(dados.beneficios || "").trim(),
    String(dados.local_trabalho).trim(),
    dados.preenchida ? 1 : 0,
    req.params.id
  );

  const atualizada = db.prepare("SELECT * FROM vagas WHERE id = ?").get(req.params.id);
  res.json(formatarVaga(atualizada));
});

// RF03 - Excluir uma vaga
app.delete("/api/vagas/:id", (req, res) => {
  const resultado = db.prepare("DELETE FROM vagas WHERE id = ?").run(req.params.id);
  if (resultado.changes === 0) return res.status(404).json({ erro: "Vaga não encontrada." });
  res.status(204).send();
});

// Resposta para rotas de API inexistentes
app.use("/api", (req, res) => {
  res.status(404).json({ erro: "Endpoint não encontrado." });
});

// Tratamento básico de erros de JSON inválido
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ erro: "O corpo da requisição contém JSON inválido." });
  }
  console.error(err);
  res.status(500).json({ erro: "Ocorreu um erro interno no servidor." });
});

app.listen(PORT, () => {
  console.log(`Sistema de vagas disponível em http://localhost:${PORT}`);
});
