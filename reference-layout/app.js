const deliveries = [
  {
    id: '#1048',
    product: 'Apple Watch Series 4',
    recipient: 'Diego Fernandes',
    address: 'Rua Guilherme Gemballa, 260\nJardim América, SC\n89 168-000',
    status: 'pending',
    postedAt: '01/07/2020',
    withdrawnAt: null,
    deliveredAt: null,
  },
  {
    id: '#2042',
    product: 'Google Home Mini',
    recipient: 'Ana Souza',
    address: 'Av. Brasil, 1200\nCentro, SP\n01 234-567',
    status: 'picked',
    postedAt: '02/07/2020',
    withdrawnAt: '06/07/2020',
    deliveredAt: null,
  },
  {
    id: '#3091',
    product: 'Nike Air Max',
    recipient: 'Carlos Lima',
    address: 'Rua das Flores, 88\nCuritiba, PR\n80 010-000',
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

let currentFilter = 'pending';
let selectedId = deliveries[0].id;
let splashTimer;

const views = {
  splash: document.getElementById('view-splash'),
  login: document.getElementById('view-login'),
  forgot: document.getElementById('view-forgot'),
  list: document.getElementById('view-list'),
  details: document.getElementById('view-details'),
};

const timelineSteps = [...document.querySelectorAll('.timeline-step')];
const timelineLines = [...document.querySelectorAll('.timeline-line')];

const statusOrder = {
  pending: 0,
  picked: 1,
  done: 2,
  returned: 3,
};

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    if (!el) return;
    el.classList.toggle('hidden', key !== name);
  });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.classList.toggle('active-jump', btn.dataset.jump === name);
  });

  if (name === 'list') {
    renderList();
  }
  if (name === 'details') {
    renderDetails();
  }
}

function listMatchesFilter(d) {
  if (currentFilter === 'pending') {
    return d.status === 'pending' || d.status === 'picked';
  }
  return d.status === 'done' || d.status === 'returned';
}

function renderList() {
  const list = document.getElementById('delivery-list');
  const filtered = deliveries.filter(listMatchesFilter);
  const countEl = document.getElementById('list-count');

  const n = filtered.length;
  countEl.textContent = `${n} entrega${n === 1 ? '' : 's'}`;

  list.innerHTML = '';
  filtered.forEach((d) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'delivery-card';
    btn.innerHTML = `
      <p class="product">${d.product}</p>
      <p class="meta">${d.recipient}</p>
      <span class="chip">${statusLabel[d.status]}</span>
    `;
    btn.addEventListener('click', () => {
      selectedId = d.id;
      showView('details');
    });
    list.appendChild(btn);
  });

  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'meta';
    empty.style.textAlign = 'center';
    empty.style.padding = '24px 8px';
    empty.textContent = 'Nenhuma entrega nesta aba.';
    list.appendChild(empty);
  }
}

function updateTimeline(status) {
  const currentIndex = statusOrder[status];
  timelineSteps.forEach((step) => {
    const idx = statusOrder[step.dataset.step];
    step.classList.toggle('active', idx <= currentIndex);
    step.classList.toggle('current', idx === currentIndex);
  });
  timelineLines.forEach((line, index) => {
    line.classList.toggle('active', index < currentIndex);
  });
}

function renderDetails() {
  const d = deliveries.find((x) => x.id === selectedId);
  if (!d) return;

  document.getElementById('d-recipient').textContent = d.recipient;
  document.getElementById('d-address').textContent = d.address;
  document.getElementById('d-status').textContent = statusLabel[d.status];
  document.getElementById('d-posted').textContent = d.postedAt;
  document.getElementById('d-withdrawn').textContent = d.withdrawnAt || '—';
  document.getElementById('d-delivered').textContent = d.deliveredAt || '—';

  updateTimeline(d.status);

  const w = document.getElementById('btn-withdraw');
  const del = document.getElementById('btn-deliver');
  const ret = document.getElementById('btn-return');

  w.disabled = d.status !== 'pending';
  del.disabled = d.status !== 'picked';
  ret.disabled = d.status !== 'picked';

  w.style.opacity = d.status !== 'pending' ? '0.45' : '1';
  del.style.opacity = d.status !== 'picked' ? '0.45' : '1';
  ret.style.opacity = d.status !== 'picked' ? '0.45' : '1';
}

/* Splash */
function startSplash() {
  clearTimeout(splashTimer);
  splashTimer = setTimeout(() => showView('login'), 2800);
}

views.splash?.addEventListener('click', () => {
  clearTimeout(splashTimer);
  showView('login');
});

/* Login */
document.getElementById('btn-enter')?.addEventListener('click', () => {
  showView('list');
});

document.getElementById('btn-forgot')?.addEventListener('click', () => {
  showView('forgot');
});

document.getElementById('btn-forgot-back')?.addEventListener('click', () => {
  showView('login');
});

/* Lista */
document.querySelectorAll('.list-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    currentFilter = tab.dataset.filter;
    document.querySelectorAll('.list-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    renderList();
  });
});

/* Detalhes */
document.getElementById('btn-back-list')?.addEventListener('click', () => {
  showView('list');
});

document.getElementById('btn-withdraw')?.addEventListener('click', () => {
  const d = deliveries.find((x) => x.id === selectedId);
  if (!d || d.status !== 'pending') return;
  d.status = 'picked';
  d.withdrawnAt = '06/07/2020';
  renderList();
  renderDetails();
});

document.getElementById('btn-deliver')?.addEventListener('click', () => {
  const d = deliveries.find((x) => x.id === selectedId);
  if (!d || d.status !== 'picked') return;
  d.status = 'done';
  d.deliveredAt = '07/07/2020';
  renderList();
  renderDetails();
});

document.getElementById('btn-return')?.addEventListener('click', () => {
  const d = deliveries.find((x) => x.id === selectedId);
  if (!d || d.status !== 'picked') return;
  d.status = 'returned';
  d.deliveredAt = null;
  renderList();
  renderDetails();
});

/* Jump toolbar */
document.querySelectorAll('[data-jump]').forEach((btn) => {
  btn.addEventListener('click', () => {
    clearTimeout(splashTimer);
    showView(btn.dataset.jump);
    if (btn.dataset.jump === 'splash') {
      startSplash();
    }
  });
});

/* Init */
showView('splash');
startSplash();
renderDetails();
