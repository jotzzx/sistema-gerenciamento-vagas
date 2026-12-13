const API = "/api/vagas";

const form = document.querySelector("#form-vaga");
const lista = document.querySelector("#lista-vagas");
const mensagem = document.querySelector("#mensagem");
const idInput = document.querySelector("#vaga-id");
const botaoSalvar = document.querySelector("#botao-salvar");
const botaoCancelar = document.querySelector("#botao-cancelar");

function mostrarMensagem(texto, tipo = "sucesso") {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
}

function limparMensagem() {
  mensagem.textContent = "";
  mensagem.className = "mensagem";
}

function valor(id) {
  return document.querySelector(`#${id}`).value.trim();
}

function dadosFormulario() {
  return {
    descricao_cargo: valor("descricao-cargo"),
    requisitos_obrigatorios: valor("requisitos-obrigatorios"),
    requisitos_desejaveis: valor("requisitos-desejaveis"),
    remuneracao: Number(valor("remuneracao")),
    beneficios: valor("beneficios"),
    local_trabalho: valor("local-trabalho"),
    preenchida: valor("preenchida") === "true"
  };
}

async function requisicao(url, opcoes = {}) {
  const resposta = await fetch(url, {
    ...opcoes,
    headers: { "Content-Type": "application/json", ...(opcoes.headers || {}) }
  });

  if (resposta.status === 204) return null;

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || "Não foi possível concluir a operação.");
  return dados;
}

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function adicionarDetalhe(pai, rotulo, conteudo) {
  const p = criarElemento("p");
  const strong = criarElemento("strong", "", `${rotulo}: `);
  p.append(strong, document.createTextNode(conteudo || "Não informado"));
  pai.appendChild(p);
}

function criarBotao(texto, classe, acao) {
  const botao = criarElemento("button", `botao ${classe}`, texto);
  botao.type = "button";
  botao.addEventListener("click", acao);
  return botao;
}

function renderizarVagas(vagas) {
  lista.replaceChildren();

  document.querySelector("#total-vagas").textContent = vagas.length;
  document.querySelector("#vagas-abertas").textContent = vagas.filter(v => !v.preenchida).length;
  document.querySelector("#vagas-preenchidas").textContent = vagas.filter(v => v.preenchida).length;

  if (vagas.length === 0) {
    lista.appendChild(criarElemento("p", "estado-vazio", "Nenhuma vaga cadastrada até o momento."));
    return;
  }

  for (const vaga of vagas) {
    const card = criarElemento("article", "vaga");
    const detalhes = criarElemento("div", "vaga-detalhes");
    detalhes.appendChild(criarElemento("h3", "", vaga.descricao_cargo));
    adicionarDetalhe(detalhes, "Remuneração", Number(vaga.remuneracao).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
    adicionarDetalhe(detalhes, "Local", vaga.local_trabalho);
    adicionarDetalhe(detalhes, "Requisitos obrigatórios", vaga.requisitos_obrigatorios);
    adicionarDetalhe(detalhes, "Requisitos desejáveis", vaga.requisitos_desejaveis);
    adicionarDetalhe(detalhes, "Benefícios", vaga.beneficios);

    const status = criarElemento("span", `status ${vaga.preenchida ? "preenchida" : "aberta"}`,
      vaga.preenchida ? "Preenchida" : "Em aberto");
    detalhes.appendChild(status);

    const acoes = criarElemento("div", "vaga-acoes");
    acoes.appendChild(criarBotao("Editar", "botao-secundario", () => editarVaga(vaga)));
    acoes.appendChild(criarBotao("Excluir", "botao-perigo", () => excluirVaga(vaga.id)));

    card.append(detalhes, acoes);
    lista.appendChild(card);
  }
}

async function carregarVagas() {
  lista.replaceChildren(criarElemento("p", "estado-vazio", "Carregando vagas..."));
  try {
    const vagas = await requisicao(API);
    renderizarVagas(vagas);
  } catch (erro) {
    lista.replaceChildren(criarElemento("p", "estado-vazio", erro.message));
  }
}

function editarVaga(vaga) {
  idInput.value = vaga.id;
  document.querySelector("#descricao-cargo").value = vaga.descricao_cargo;
  document.querySelector("#requisitos-obrigatorios").value = vaga.requisitos_obrigatorios;
  document.querySelector("#requisitos-desejaveis").value = vaga.requisitos_desejaveis || "";
  document.querySelector("#remuneracao").value = vaga.remuneracao;
  document.querySelector("#beneficios").value = vaga.beneficios || "";
  document.querySelector("#local-trabalho").value = vaga.local_trabalho;
  document.querySelector("#preenchida").value = String(vaga.preenchida);

  document.querySelector("#titulo-formulario").textContent = "Editar vaga";
  botaoSalvar.textContent = "Salvar alterações";
  botaoCancelar.classList.remove("oculto");
  limparMensagem();
  document.querySelector("#descricao-cargo").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelarEdicao() {
  form.reset();
  idInput.value = "";
  document.querySelector("#preenchida").value = "false";
  document.querySelector("#titulo-formulario").textContent = "Cadastrar nova vaga";
  botaoSalvar.textContent = "Cadastrar vaga";
  botaoCancelar.classList.add("oculto");
  limparMensagem();
}

async function excluirVaga(id) {
  if (!window.confirm("Tem certeza de que deseja excluir esta vaga?")) return;

  try {
    await requisicao(`${API}/${id}`, { method: "DELETE" });
    mostrarMensagem("Vaga excluída com sucesso.");
    await carregarVagas();
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
  }
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limparMensagem();

  const id = idInput.value;
  const metodo = id ? "PUT" : "POST";
  const url = id ? `${API}/${id}` : API;

  try {
    await requisicao(url, {
      method: metodo,
      body: JSON.stringify(dadosFormulario())
    });
    mostrarMensagem(id ? "Vaga atualizada com sucesso." : "Vaga cadastrada com sucesso.");
    cancelarEdicao();
    await carregarVagas();
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
  }
});

botaoCancelar.addEventListener("click", cancelarEdicao);
document.querySelector("#botao-atualizar").addEventListener("click", carregarVagas);

carregarVagas();
