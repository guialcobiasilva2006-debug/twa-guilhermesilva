# Ficha 10 — MongoDB com Mongoose · MongoDB with Mongoose

Aula 10 (26/11/2026) · Licenciatura em Engenharia Informática, ISLA Gaia

PT — Substituição da persistência em memória da API REST (Express 5) pelo MongoDB com Mongoose. Inclui ligação centralizada (`src/db.js`), modelos `Item` e `Author` com validação, `timestamps` e relação `ref`/`populate`, script de `seed` idempotente, tratamento de `ValidationError` e `CastError` no `errorHandler` e testes automatizados com `node:assert`.

EN — Replacement of in-memory persistence in the Express 5 REST API with MongoDB and Mongoose. Includes centralized database connection (`src/db.js`), `Item` and `Author` models with validation, `timestamps` and `ref`/`populate` relation, idempotent `seed` script, `ValidationError` and `CastError` handling in `errorHandler`, and automated tests with `node:assert`.

## O que está feito / What is done
- **Ligação e Configuração (`src/db.js`, `src/server.js`, `src/config.js`, `.env.example`)**: Ligação ao MongoDB via `MONGODB_URI` antes de abrir a porta HTTP e registo do nome da base de dados ativa.
- **Modelos e Seed (`src/entities/items/model.js`, `src/entities/authors/model.js`, `src/seed.js`)**: Esquemas Mongoose com validação, `timestamps`, referência `author` (`ref: 'Author'`) e script `seed` que repõe e insere dados sem duplicar ao correr duas vezes.
- **Rotas e Erros (`src/entities/items/router.js`, `src/entities/authors/router.js`, `src/errors.js`)**: CRUD sobre Mongoose com pesquisa, filtro por categoria, paginação, `populate('author', 'name country')` no detalhe do item e conversão de `ValidationError` (`400`) e `CastError` em `_id` (`404`).
- **Testes (`check.mjs`)**: Verificação automática de `200`, `201`, `400`, `404` (incluindo `_id` inexistente, `/items/abc` e `DELETE` repetido) e persistência após reinício do servidor.

## Declaração de Utilização de Inteligência Artificial / AI Declaration
Declaro que utilizei ferramentas de Inteligência Artificial (IA) como apoio na estruturação dos módulos, integração com Mongoose, tratamento de erros e elaboração desta documentação para a realização desta Ficha 10.

## Como correr / How to run

```bash
npm install     # Instalar dependências · Install dependencies
npm run seed    # Popular base de dados (idempotente) · Seed database (idempotent)
npm run dev     # Iniciar servidor após ligar ao MongoDB · Start server after connecting to MongoDB
node check.mjs  # Correr testes (noutro terminal) · Run automated checks (another terminal)


O zod já validava o corpo do POST. Porque é que o model.js valida outra vez? 

O Zod valida apenas o payload dos pedidos; o model.js garante a integridade na própria base de dados. O seed.js é um exemplo que o Zod nunca vê porque escreve direto com insertMany. Sem runValidators: true no PUT, o Mongoose não validou na atualização, aceitou price: -5 com 200 e gravou o valor inválido na BD.


O autor estava embutido no item e passou a ser uma referência; as tags continuam embutidas. Porquê uma coisa e outra? No teu projeto, qual é a relação da tua entidade com a de um colega e de que lado fica o ref?

As tags são valores simples ligados ao item sem entidade própria, por isso ficam embutidas; já o autor tem dados próprios e relação normalizada com ref e populate. No projeto, o ref fica do lado que tem «um» (a entidade que aponta para o _id da outra).

O identificador passou de 7 para uma string de 24 caracteres. O que muda no cliente Vue (pensa nos links, no: key, no get(id))? Onde é que se decide que /api/items/abc é um 404 e porque é que essa decisão não está em nenhuma rota?

No Vue, o ID passa a string de 24 caracteres nos links (/items/:id), :key e métodos como get(id). O 404 em /api/items/abc decide-se no errorHandler (CastError com err.path === '_id') e não numa rota porque o Mongoose lança o erro na conversão de ObjectId e ele sobe para o middleware central.

Os mesmos dados em SQL: o que é que o PostgreSQL teria recusado e o MongoDB guardou (pensa no POST com um autor que não existe, e no nmae: 42 da Parte 0)? O que é que o MongoDB te deu em troca? Qual escolherias para o teu projeto, e porquê? (Prepara a secção <<que modelo e porquê do relatório do M3.)

O PostgreSQL recusaria um author inexistente (FOREIGN KEY) e nmae: 42 / price: 'free' (esquema e tipos rígidos), enquanto o MongoDB aceitou e deu em troca flexibilidade de estrutura e iteração rápida. Para o projeto, escolheria o modelo que melhor equilibrar integridade relacional e evolução do esquema.