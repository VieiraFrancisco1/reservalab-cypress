# ReservaLab

Sistema de reservas dos três laboratórios do IFCE — Campus Boa Viagem.

[Site oficial](https://reservalab-ifce.web.app/) · [Protótipo no Figma](https://www.figma.com/design/H3irZVhZBTx4tlFAi6vWiq)

## Funcionalidades

- Agenda semanal por laboratório, com horários disponíveis, reservados e encerrados.
- Acesso institucional por e-mail e senha, com permissões de docente e coordenação.
- Reservas em nome próprio ou, pela coordenação, para outros docentes, inclusive séries semanais.
- Cadastro de docentes, vínculos de disciplinas e turmas, horários e semanas liberadas.
- Filtros de reservas por laboratório, dia e, para a coordenação, professor.
- Personalização de cores, perfil e foto; interface responsiva.

A versão institucional usa o Firebase Authentication e o Firestore. A API roda no Vercel e valida as permissões antes de acessar o banco. As regras do Firestore bloqueiam o acesso direto do navegador. A demonstração local usa perfis fictícios e armazenamento do navegador.

## Estrutura

| Pasta / arquivo | Finalidade |
| --- | --- |
| `dist/` | Interface, agenda, autenticação e imagens |
| `api/` | Rotas da API |
| `server/` | Regras da API, permissões e integração com Firebase |
| `tests/` | Testes automatizados |
| `firebase.json`, `firestore.rules` | Configuração de hospedagem e regras |

## Desenvolvimento

Com Node.js 24, instale as dependências e execute os testes:

```bash
npm ci
npm run check
npm test
npx http-server dist -p 4173
```

Acesse http://localhost:4173 para a demonstração. O ambiente institucional exige uma conta autorizada e os serviços configurados.

## Publicação

O site oficial é hospedado no projeto Firebase `reservalabb`, no endereço `reservalab-ifce.web.app`. A API institucional usa o projeto Vercel `reservalab-ifce-bv`.

A publicação da interface, quando autorizada, utiliza:

```bash
npx firebase-tools deploy --only hosting --project reservalabb
npx firebase-tools hosting:clone reservalabb:live reservalab-ifce:live --project reservalabb
```

As credenciais e a identidade de serviço são configuradas fora do repositório. Não versionar tokens, chaves privadas, arquivos .env ou dados reais de usuários.

A branch `main` guarda a versão estável. O GitHub Actions verifica a sintaxe e roda os testes em cada pull request antes da integração.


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

Na primeira execução automatizada, no repositório original, cinco testes passaram e o CT04 falhou porque o título da agenda é ocultado intencionalmente no layout mobile. Corrigimos o teste para verificar a agenda e os controles visíveis no celular, sem eliminar a reserva e suas asserções. A nova execução será registrada após a confirmação dos resultados. [Log da primeira execução](https://github.com/VieiraFrancisco1/reservalab/actions/runs/48175752188).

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
**Obtido na inspeção do código:** a atualização periódica é ignorada enquanto o modal está aberto e o fechamento original não renderiza novamente a agenda. O cenário CT06 verifica esse comportamento. A reprodução no navegador ainda precisa ser confirmada.  
**Melhoria implementada na branch:** atualizar a agenda ao fechar um formulário cujo horário já começou. A versão oficial não foi alterada.

### Parecer de homologação

**NO-GO provisório para liberação desta versão acadêmica.** A primeira execução E2E teve uma falha no teste mobile; o reteste ainda não foi confirmado. Não foi constatada uma falha crítica de produção; a decisão final fica pendente dos resultados dos seis cenários, das verificações de regressão e da validação do ambiente alvo. Se todos passarem, registrar GO para o escopo da demonstração local. O ambiente institucional não foi homologado por estes testes.

| Verificação | Resultado |
| --- | --- |
| Cypress CT01–CT06 | Primeira execução: 5 aprovados, 1 reprovado; reteste pendente |
| npm run check | Aprovado na primeira execução |
| npm test | Aprovado na primeira execução |

As capturas e os vídeos ficam nas pastas `cypress/screenshots` e `cypress/videos`. Guardar as evidências antes de uma nova execução. Não incluir credenciais ou dados de usuários reais.

### Apresentação (sem slides)

Francisco: apresentar o projeto, ambiente de demonstração, CT01 e CT02; mostrar o relógio no código.  
Ronald: apresentar CT03 e CT04, explicar CT05 e CT06, a melhoria e o parecer de homologação. Os dois devem executar os testes e saber alterar o horário simulado.
