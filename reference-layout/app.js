const deliveries = [
  {
    id: 'ent-01',
    recipient: 'Diego Fernandes',
    address: 'Rua Guilherme Gemballa, 260, Jardim America, SC',
    status: 'pending',
    postedAt: '01/07/2020',
    withdrawnAt: null,
    deliveredAt: null,
  },
  {
    id: 'ent-02',
    recipient: 'Ana Souza',
    address: 'Av. Brasil, 1200, Centro, SP',
    status: 'picked',
    postedAt: '02/07/2020',
    withdrawnAt: '06/07/2020',
    deliveredAt: null,
  },
  {
    id: 'ent-03',
    recipient: 'Carlos Lima',
    address: 'Rua das Flores, 88, Curitiba, PR',
    status: 'done',
    postedAt: '28/06/2020',
    withdrawnAt: '29/06/2020',
    deliveredAt: '01/07/2020',
  },
];

const statusLabel = {
  pending: 'Aguardando retirada',
  picked: 'Retirado',
  done: 'Entregue',
  returned: 'Devolvido',
};

let currentScreen = 'login';
let currentFilter = 'all';
let selectedDeliveryId = deliveries[0].id;

const screens = {
  login: document.getElementById('screen-login'),
  list: document.getElementById('screen-list'),
  details: document.getElementById('screen-details'),
};

const screenButtons = [...document.querySelectorAll('.state-buttons .ghost')];
const filterButtons = [...document.querySelectorAll('.mini')];
const timelineSteps = [...document.querySelectorAll('.timeline-step')];
const timelineLines = [...document.querySelectorAll('.timeline-line')];

const statusOrder = {
  pending: 0,
  picked: 1,
  done: 2,
  returned: 3,
};

function updateTimeline(status) {
  const currentIndex = statusOrder[status];

  timelineSteps.forEach((step) => {
    const stepIndex = statusOrder[step.dataset.step];
    step.classList.toggle('active', stepIndex <= currentIndex);
    step.classList.toggle('current', stepIndex === currentIndex);
  });

  timelineLines.forEach((line, index) => {
    line.classList.toggle('active', index < currentIndex);
  });
}

function setScreen(screen) {
  currentScreen = screen;
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle('active', key === screen);
  });
  screenButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.screen === screen);
  });
}

function filteredDeliveries() {
  if (currentFilter === 'all') return deliveries;
  if (currentFilter === 'pending') return deliveries.filter((d) => d.status === 'pending');
  if (currentFilter === 'picked') return deliveries.filter((d) => d.status === 'picked');
  return deliveries.filter((d) => d.status === 'done' || d.status === 'returned');
}

function renderList() {
  const list = document.getElementById('delivery-list');
  list.innerHTML = '';
  filteredDeliveries().forEach((delivery) => {
    const el = document.createElement('article');
    el.className = 'delivery-item';
    el.innerHTML = `
      <h4>${delivery.id} - ${delivery.recipient}</h4>
      <p>${delivery.address}</p>
      <p class="status">${statusLabel[delivery.status]}</p>
      <button class="open" data-id="${delivery.id}">Ver detalhes</button>
    `;
    list.appendChild(el);
  });

  [...document.querySelectorAll('.open')].forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDeliveryId = btn.dataset.id;
      renderDetails();
      setScreen('details');
    });
  });
}

function renderDetails() {
  const d = deliveries.find((item) => item.id === selectedDeliveryId);
  if (!d) return;

  document.getElementById('d-recipient').textContent = d.recipient;
  document.getElementById('d-address').textContent = d.address;
  document.getElementById('d-status').textContent = statusLabel[d.status];
  document.getElementById('d-posted').textContent = d.postedAt;
  document.getElementById('d-withdrawn').textContent = d.withdrawnAt || '--/--/----';
  document.getElementById('d-delivered').textContent = d.deliveredAt || '--/--/----';
  updateTimeline(d.status);

  const endpointChip = document.getElementById('details-endpoint');
  const btnWithdraw = document.getElementById('btn-withdraw');
  const btnDeliver = document.getElementById('btn-deliver');
  const btnReturn = document.getElementById('btn-return');

  btnWithdraw.disabled = d.status !== 'pending';
  btnDeliver.disabled = d.status !== 'picked';
  btnReturn.disabled = d.status !== 'picked';

  if (d.status === 'pending') {
    endpointChip.textContent = 'PATCH /deliveryman/deliveries/:id/withdraw';
  } else if (d.status === 'picked') {
    endpointChip.textContent = 'PATCH /deliveryman/deliveries/:id/deliver | /return';
  } else {
    endpointChip.textContent = 'Fluxo finalizado';
  }
}

screenButtons.forEach((btn) => {
  btn.addEventListener('click', () => setScreen(btn.dataset.screen));
});

document.getElementById('btn-enter').addEventListener('click', () => {
  setScreen('list');
});

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove('active'));
    btn.classList.add('active');
    renderList();
  });
});

document.getElementById('btn-withdraw').addEventListener('click', () => {
  const d = deliveries.find((item) => item.id === selectedDeliveryId);
  if (!d || d.status !== 'pending') return;
  d.status = 'picked';
  d.withdrawnAt = '06/07/2020';
  renderList();
  renderDetails();
});

document.getElementById('btn-deliver').addEventListener('click', () => {
  const d = deliveries.find((item) => item.id === selectedDeliveryId);
  if (!d || d.status !== 'picked') return;
  d.status = 'done';
  d.deliveredAt = '07/07/2020';
  renderList();
  renderDetails();
});

document.getElementById('btn-return').addEventListener('click', () => {
  const d = deliveries.find((item) => item.id === selectedDeliveryId);
  if (!d || d.status !== 'picked') return;
  d.status = 'returned';
  d.deliveredAt = null;
  renderList();
  renderDetails();
});

renderList();
renderDetails();
setScreen(currentScreen);
