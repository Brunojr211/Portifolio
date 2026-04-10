let mode = 'login';
let token = localStorage.getItem('token') || '';
let selectedPaidPlanId = 'pro';

const authForm = document.getElementById('authForm');
const authMessage = document.getElementById('authMessage');
const authSubmit = document.getElementById('authSubmit');
const btnLoginTab = document.getElementById('btnLoginTab');
const btnRegisterTab = document.getElementById('btnRegisterTab');
const nameInput = document.getElementById('name');
const planBadge = document.getElementById('planBadge');

const dashboardPanel = document.getElementById('dashboardPanel');
const uploadPanel = document.getElementById('uploadPanel');
const historyPanel = document.getElementById('historyPanel');

function setMode(nextMode) {
  mode = nextMode;
  authSubmit.textContent = mode === 'login' ? 'Entrar' : 'Registrar';
  nameInput.style.display = mode === 'login' ? 'none' : 'block';
  btnLoginTab.classList.toggle('active', mode === 'login');
  btnRegisterTab.classList.toggle('active', mode === 'register');
}

btnLoginTab.addEventListener('click', () => setMode('login'));
btnRegisterTab.addEventListener('click', () => setMode('register'));
setMode('login');

async function apiFetch(url, options = {}) {
  const headers = options.headers || {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro de requisição');
  }

  return data;
}

function setAuthState(isAuthed) {
  dashboardPanel.classList.toggle('hidden', !isAuthed);
  uploadPanel.classList.toggle('hidden', !isAuthed);
  historyPanel.classList.toggle('hidden', !isAuthed);
}

function renderDashboard(data) {
  document.getElementById('creditsValue').textContent = data.user.credits;
  document.getElementById('questionsValue').textContent = data.totals.total_questions || 0;
  document.getElementById('cacheValue').textContent = data.totals.cached_answers || 0;
  planBadge.textContent = `Plano: ${data.user.plan}`;
}

async function loadPlans() {
  const data = await apiFetch('/plans');
  const plans = data.plans || [];
  const proPlan = plans.find((p) => p.priceCents > 0);
  if (proPlan) {
    selectedPaidPlanId = proPlan.id;
    document.getElementById('proPlanName').textContent = proPlan.name;
    document.getElementById('proPlanPrice').textContent = `R$ ${(proPlan.priceCents / 100).toFixed(2).replace('.', ',')}`;
    document.getElementById('proPlanCredits').textContent = `${proPlan.credits} créditos por compra`;
  }
}

async function loadDashboard() {
  const data = await apiFetch('/dashboard/summary');
  renderDashboard(data);
}

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const payload = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      password: document.getElementById('password').value,
    };

    const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
    const data = await apiFetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    token = data.token;
    localStorage.setItem('token', token);
    authMessage.textContent = 'Autenticado com sucesso.';
    setAuthState(true);
    await loadDashboard();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

const uploadForm = document.getElementById('uploadForm');
uploadForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const imageInput = document.getElementById('imageInput');
    const formData = new FormData();
    formData.append('image', imageInput.files[0]);

    const data = await apiFetch('/question/upload', { method: 'POST', body: formData });

    document.getElementById('result').classList.remove('hidden');
    document.getElementById('preview').src = data.imageUrl;
    document.getElementById('questionText').textContent = data.questionText;
    document.getElementById('answerText').textContent = data.answerText;

    const audioPlayer = document.getElementById('audioPlayer');
    if (data.audioUrl) {
      audioPlayer.src = data.audioUrl;
      audioPlayer.classList.remove('hidden');
    } else {
      audioPlayer.classList.add('hidden');
    }

    await loadDashboard();
  } catch (error) {
    alert(error.message);
  }
});

document.getElementById('refreshHistory').addEventListener('click', async () => {
  try {
    const data = await apiFetch('/history');
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';

    data.history.forEach((item) => {
      const li = document.createElement('li');
      const cacheLabel = item.from_cache ? ' (cache)' : '';
      li.textContent = `${new Date(item.created_at).toLocaleString()}${cacheLabel}: ${item.answer_text.slice(0, 100)}...`;
      historyList.appendChild(li);
    });
  } catch (error) {
    alert(error.message);
  }
});

document.getElementById('buyProBtn').addEventListener('click', async () => {
  try {
    const data = await apiFetch('/billing/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: selectedPaidPlanId }),
    });
    window.location.href = data.checkoutUrl;
  } catch (error) {
    alert(error.message);
  }
});

loadPlans().catch(() => null);

if (token) {
  setAuthState(true);
  loadDashboard().catch(() => {
    setAuthState(false);
    localStorage.removeItem('token');
    token = '';
  });
}
