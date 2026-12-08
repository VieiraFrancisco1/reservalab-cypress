# ReservaLab — Testes E2E com Cypress

Cópia acadêmica do ReservaLab, sistema de reservas dos laboratórios do IFCE — Campus Boa Viagem. O [repositório original](https://github.com/VieiraFrancisco1/reservalab) mantém os créditos e o histórico do projeto. Esta cópia é destinada aos testes de TQS, sem publicação no ambiente institucional.

Requisitos: Git, Node.js 24 e npm. A pasta `dist/` contém a interface, `tests/` contém os testes originais e `cypress/e2e/` contém os testes de ponta a ponta.

## Atividade de TQS — Testes E2E com Cypress

**Dupla:** Francisco e Ronald  
**Professor:** Wesnei de Paiva Batista

### Executar

Usamos a demonstração local, com a professora fictícia Ana Costa e agenda vazia no início de cada teste. Não usamos o banco de dados institucional.

```powershell
git clone https://github.com/VieiraFrancisco1/reservalab-cypress.git
cd reservalab-cypress
npm ci
npm install --no-save --package-lock=false cypress@15
node servidor-local.cjs
```

Em outro terminal, na pasta do projeto:

```powershell
npx cypress open
```

Selecione E2E Testing, um navegador e `reservas.cy.js`. Para rodar todos os testes sem a interface do Cypress:

```powershell
npx cypress run
npm run check
npm test
```

### Histórico da execução

Na primeira execução automatizada, no repositório original, cinco testes passaram e o CT04 falhou porque o título da agenda é ocultado intencionalmente no layout mobile. Corrigimos o teste para verificar a agenda e os controles visíveis no celular, sem eliminar a reserva e suas asserções. Após o ajuste, os seis testes passaram no GitHub Actions e também na execução local pelo Chrome, em 08/12/2026. [Log da primeira execução](https://github.com/VieiraFrancisco1/reservalab/actions/runs/48175752188).

### Plano de testes e rastreabilidade

Arquivo: [cypress/e2e/reservas.cy.js](cypress/e2e/reservas.cy.js).

| ID | Cenário | Procedimento | Resultado esperado |
| --- | --- | --- | --- |
| CT01 | Fluxo principal | Entrar, preencher disciplina e turma, confirmar e abrir Minhas reservas | Confirmação na agenda, dados corretos e uma reserva gravada |
| CT02 | Validação e exceção | Abrir o formulário às 12h59 e confirmar às 13h | Mensagem de horário iniciado; nenhuma reserva salva |
| CT03 | Navegação e integridade | Trocar para Lab. 2 e filtrar Noite | Rota, laboratório e horários atualizados |
| CT04 | Responsividade | Reservar em viewport 390 × 844 | Formulário e confirmação acessíveis no celular |
| CT05 | Recurso avançado | Avançar o relógio em um minuto | Horário livre passa para encerrado |
| CT06 | Regressão | Confirmar depois do início, fechar o formulário | Agenda mostra Encerrado imediatamente |

### Recurso avançado: relógio do Cypress

O ReservaLab usa a data atual e atualiza a agenda a cada 60 segundos. Com `cy.clock()` controlamos o relógio do navegador e com `cy.tick()` avançamos o tempo, acionando os temporizadores sem esperar um minuto de verdade. A data escolhida é 08/12/2026, às 12h59, no fuso de Fortaleza. O teste inicia antes da aula das 13h.

Documentação oficial consultada:
- [cy.clock()](https://docs.cypress.io/api/commands/clock)
- [cy.tick()](https://docs.cypress.io/api/commands/tick)

### Registro de melhoria — RL-01

**Título:** Agenda pode ficar desatualizada após fechar o formulário de reserva.  
**Severidade proposta:** média (problema visual; a regra de negócio impede gravar um horário vencido).  
**Passos:** entrar antes das 13h; abrir a reserva das 13h; avançar o relógio em 60 segundos; tentar confirmar; fechar o formulário.  
**Esperado:** o horário deve aparecer como Encerrado imediatamente.  
**Obtido na inspeção do código:** a atualização periódica é ignorada enquanto o modal está aberto e o fechamento original não renderiza novamente a agenda. O cenário CT06 verifica esse comportamento. O teste de regressão CT06 passou com a correção; não foi executado no navegador antes da correção, portanto o defeito original foi identificado por inspeção do código.  
**Melhoria implementada nesta versão acadêmica:** atualizar a agenda ao fechar um formulário cujo horário já começou. A versão oficial não foi alterada.

### Parecer de homologação

**GO para a versão de demonstração local.** Os seis cenários E2E passaram após a correção do teste mobile, tanto no GitHub Actions quanto no Chrome local. A verificação de sintaxe e os testes originais também passaram no GitHub Actions. O fluxo de reserva, a regra de bloqueio de horários iniciados, a navegação e o uso em resolução mobile foram validados. Este parecer não se estende à versão institucional nem à integração com o Firebase, que não foram testadas nesta atividade.

| Verificação | Resultado |
| --- | --- |
| Cypress CT01–CT06 | 6 aprovados, 0 reprovados (GitHub Actions e Chrome local) |
| npm run check | Aprovado no GitHub Actions |
| npm test | Aprovado no GitHub Actions |

Evidências: [execução aprovada no GitHub Actions](https://github.com/VieiraFrancisco1/reservalab-cypress/actions/runs/48177337101), em 08/12/2026. A execução local no Chrome mostrou seis testes aprovados em cerca de 12 segundos.

As capturas e os vídeos ficam nas pastas `cypress/screenshots` e `cypress/videos`. Guardar as evidências antes de uma nova execução. Não incluir credenciais ou dados de usuários reais.

### Apresentação (sem slides)

Francisco: apresentar o projeto, ambiente de demonstração, CT01 e CT02; mostrar o relógio no código.  
Ronald: apresentar CT03 e CT04, explicar CT05 e CT06, a melhoria e o parecer de homologação. Os dois devem executar os testes e saber alterar o horário simulado.
