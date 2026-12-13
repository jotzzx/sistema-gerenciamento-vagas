Sistema de Gerenciamento de Vagas de Emprego
Aplicação web acadêmica para administrar oportunidades de emprego de um departamento de Recursos Humanos.
Funcionalidades
RF01 – Cadastro: registra cargo, requisitos obrigatórios e desejáveis, remuneração, benefícios e local de trabalho.
RF02 – Alteração: permite editar os dados e indicar se a vaga está aberta ou preenchida.
RF03 – Exclusão: remove uma vaga pelo seu identificador.
RF04 – Listagem: apresenta todas as vagas cadastradas.
Tecnologias
Node.js
Express
SQLite com better-sqlite3
HTML5, CSS3 e JavaScript (Fetch API)
Requisitos para executar
Node.js versão 18 ou superior.
npm (instalado junto com o Node.js).
Como executar localmente
Baixe ou clone este repositório.
Abra um terminal na pasta principal do projeto.
Instale as dependências:
```bash
   npm install
   ```
Inicie o servidor:
```bash
   npm start
   ```
Acesse no navegador:
`http://localhost:3000`
O banco `vagas.db` e a tabela `vagas` são criados automaticamente na primeira execução. O arquivo do banco é mantido localmente e está incluído no `.gitignore`.
Rotas da API
A API utiliza o prefixo `/api`.
Método	Rota	Descrição
GET	`/api/vagas`	Lista todas as vagas
GET	`/api/vagas/:id`	Consulta uma vaga específica
POST	`/api/vagas`	Cadastra uma vaga
PUT	`/api/vagas/:id`	Atualiza uma vaga
DELETE	`/api/vagas/:id`	Exclui uma vaga
Exemplo de cadastro (POST)
Endpoint: `http://localhost:3000/api/vagas`
Corpo JSON:
```json
{
  "descricao\_cargo": "Assistente administrativo",
  "requisitos\_obrigatorios": "Ensino médio completo e conhecimento em informática",
  "requisitos\_desejaveis": "Experiência com atendimento",
  "remuneracao": 2500,
  "beneficios": "Vale-transporte e vale-alimentação",
  "local\_trabalho": "Catalão - GO",
  "preenchida": false
}
```
Exemplo de atualização (PUT)
Endpoint: `http://localhost:3000/api/vagas/1`
Envie os campos que deseja atualizar. Para marcar a vaga como preenchida:
```json
{
  "preenchida": true
}
```
Respostas esperadas
`200`: consulta ou atualização concluída.
`201`: cadastro realizado.
`204`: exclusão realizada.
`400`: dados inválidos ou obrigatórios ausentes.
`404`: vaga ou rota não encontrada.
`500`: erro interno do servidor.
Testes manuais
Inicie o servidor e abra a página inicial.
Cadastre uma vaga e confira se aparece na lista.
Edite a vaga e salve as alterações.
Altere a situação para “Preenchida”.
Exclua a vaga e confirme que ela não aparece mais.
Atualize a página para conferir a persistência dos dados.
Também é possível testar a API com ferramentas como Postman ou Insomnia.
Publicação no GitLab ou GitHub
Crie um repositório vazio na plataforma escolhida.
Envie os arquivos deste projeto, mantendo a estrutura de pastas.
Não envie a pasta `node\_modules` nem o banco local `vagas.db`.
Na página do repositório, confira se o arquivo `README.md` está visível.
Para enviar pelo Git usando o terminal, dentro da pasta do projeto:
```bash
git init
git add .
git commit -m "Projeto inicial: sistema de gerenciamento de vagas"
git branch -M main
git remote add origin URL\_DO\_SEU\_REPOSITORIO
git push -u origin main
```
Substitua `URL\_DO\_SEU\_REPOSITORIO` pelo endereço HTTPS ou SSH do repositório que você criou.
Observação sobre implantação
O projeto está preparado para execução local. Para disponibilizá-lo publicamente em um serviço de hospedagem, é necessário configurar o deploy e garantir armazenamento persistente para o arquivo SQLite. O simples envio ao GitHub ou GitLab publica o código-fonte, mas não coloca automaticamente a aplicação em funcionamento na internet.
Referências
Node.js: https://nodejs.org/docs/latest/api/
Express: https://expressjs.com/
SQLite: https://www.sqlite.org/docs.html
MDN Web Docs: https://developer.mozilla.org/pt-BR/
GitHub Docs: https://docs.github.com/
GitLab Docs: https://docs.gitlab.com/
