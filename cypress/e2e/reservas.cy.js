const dia = '2026-12-08';
const inicio = Date.parse(dia + 'T12:59:00-03:00');
const horario = (lab = '1', slot = '1300') =>
  '[data-action="reserve"][data-lab="' + lab + '"][data-date="' + dia + '"][data-slot="' + slot + '"]';

// Pausas apenas para acompanhar a demonstração visual (cypress open).
// Não são usadas para validar resultados nem durante cypress run.
function pausaApresentacao() {
  if (Cypress.config('isInteractive')) cy.wait(1200, { log: false });
}

function entrar(mobile = false) {
  if (mobile) cy.viewport(390, 844);
  cy.clock(inicio);
  cy.visit('/', {
    onBeforeLoad(win) {
      win.localStorage.clear();
      win.sessionStorage.clear();
      // Agenda vazia: sem interferência de reservas fictícias anteriores.
      win.localStorage.setItem('reservalab:agenda:v2', JSON.stringify({
        bookings: [], notifications: []
      }));
    }
  });
  cy.get('#demo-profile').should('exist');
  cy.tick(2500);
  cy.get('#reservalab-splash').should('not.exist');
  cy.get('#demo-profile').select('ana');
  pausaApresentacao();
  cy.get('#login-form button[type="submit"]').click();
  pausaApresentacao();
  cy.get('.calendar-grid').should('be.visible');
  if (mobile) {
    cy.get('.calendar-mobile-days').should('be.visible');
  } else {
    cy.contains('h1', 'Agenda semanal').should('be.visible');
  }
}

function reservar(disciplina, turma) {
  cy.get(horario()).should('be.visible').click();
  pausaApresentacao();
  cy.get('#booking-form').should('be.visible');
  cy.get('#booking-subject').type(disciplina);
  pausaApresentacao();
  cy.get('#booking-classGroup').type(turma);
  pausaApresentacao();
  cy.contains('#booking-form button', 'Reservar horário').click();
  pausaApresentacao();
  cy.get('#toast').should('contain.text', 'Reserva confirmada.');
  cy.get(horario()).should('not.exist');
  cy.get('td.calendar-selected').contains(disciplina).should('be.visible');
}

function conferirReservas(quantidade) {
  cy.window().then(win => {
    const agenda = JSON.parse(win.localStorage.getItem('reservalab:agenda:v2'));
    expect(agenda.bookings).to.have.length(quantidade);
  });
}

function celula13h() {
  return cy.contains('.calendar-time', /^13:00/).closest('tr').find('td.calendar-selected');
}

describe('ReservaLab - testes E2E', () => {
  it('CT01 - realiza uma reserva e confere os dados', () => {
    entrar();
    reservar('Banco de Dados', 'ADS');
    conferirReservas(1);
    cy.window().then(win => {
      const [reserva] = JSON.parse(win.localStorage.getItem('reservalab:agenda:v2')).bookings;
      expect(reserva).to.include({ lab: '1', date: dia, slot: '1300',
        teacher: 'ana', subject: 'Banco de Dados', classGroup: 'ADS' });
    });
    cy.get('.main-nav a[href="#reservas"]').click();
    pausaApresentacao();
    cy.location('hash').should('eq', '#reservas');
    cy.get('#main').should('contain.text', 'Banco de Dados');
  });

  it('CT02 - rejeita reserva depois do inicio do horario', () => {
    entrar();
    cy.get(horario()).click();
    pausaApresentacao();
    cy.get('#booking-form').should('be.visible');
    cy.tick(57500);
    pausaApresentacao();
    cy.contains('#booking-form button', 'Reservar horário').click();
    pausaApresentacao();
    cy.get('#booking-form .form-error').should('be.visible')
      .and('contain.text', 'Este horário já começou');
    conferirReservas(0);
    cy.screenshot('CT02-reserva-rejeitada');
    pausaApresentacao();
  });

  it('CT03 - muda de laboratorio e filtra o turno', () => {
    entrar();
    cy.get(horario()).should('be.visible');
    cy.get('[data-action="lab"][data-lab="2"]').click();
    pausaApresentacao();
    cy.get('[data-action="lab"][data-lab="2"]').should('have.attr', 'aria-pressed', 'true');
    cy.location('hash').should('include', '#agenda/2/');
    cy.get(horario('2')).should('be.visible');
    cy.get(horario()).should('not.exist');
    cy.get('[data-action="period"][data-value="Noite"]').click();
    pausaApresentacao();
    cy.get('[data-action="period"][data-value="Noite"]').should('have.attr', 'aria-pressed', 'true');
    cy.get(horario('2')).should('not.exist');
    cy.get(horario('2', '1830')).should('be.visible');
  });

  it('CT04 - reserva pelo celular', () => {
    entrar(true);
    cy.get('.calendar-mobile-days').should('be.visible');
    reservar('Programação Web', 'ADS');
    conferirReservas(1);
    cy.screenshot('CT04-reserva-mobile');
    pausaApresentacao();
  });

  it('CT05 - encerra o horario automaticamente com o relogio', () => {
    entrar();
    cy.get(horario()).should('contain.text', 'Livre');
    cy.screenshot('CT05-livre');
    pausaApresentacao();
    // O sistema atualiza a agenda de minuto em minuto.
    cy.tick(60000);
    pausaApresentacao();
    cy.get(horario()).should('not.exist');
    celula13h().should('contain.text', 'Encerrado');
    cy.screenshot('CT05-encerrado');
    pausaApresentacao();
  });

  it('CT06 - atualiza a agenda ao fechar uma reserva vencida', () => {
    entrar();
    cy.get(horario()).click();
    pausaApresentacao();
    cy.tick(60000);
    pausaApresentacao();
    cy.contains('#booking-form button', 'Reservar horário').click();
    pausaApresentacao();
    cy.get('#booking-form .form-error').should('contain.text', 'Este horário já começou');
    cy.get('#modal [aria-label="Fechar janela"]').click();
    pausaApresentacao();
    cy.get('#modal').should('not.be.visible');
    celula13h().should('contain.text', 'Encerrado');
    cy.get(horario()).should('not.exist');
  });
});
