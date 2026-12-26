const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');

const teaForm = document.getElementById('tea-form');
const teaFormTitle = document.getElementById('tea-form-title');
const teaSubmitBtn = document.getElementById('tea-submit-btn');
const teaCancelBtn = document.getElementById('tea-cancel-btn');
const teasTableBody = document.getElementById('teas-table-body');
const messagesTableBody = document.getElementById('messages-table-body');

let adminToken = localStorage.getItem('tealeaf_admin_token') || '';

function showDashboard() {
    loginSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    loadTeas();
    loadMessages();
}

function showLogin() {
    localStorage.removeItem('tealeaf_admin_token');
    adminToken = '';
    dashboardSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
}

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
        const res = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message || 'Login failed');
        }

        adminToken = data.token;
        localStorage.setItem('tealeaf_admin_token', adminToken);
        showDashboard();
    } catch (error) {
        loginError.textContent = error.message;
    }
});

logoutBtn.addEventListener('click', showLogin);

async function loadTeas() {
    const res = await fetch('/api/productss');
    const teas = await res.json();

    if (!teas.length) {
        teasTableBody.innerHTML = '<tr><td colspan="5">No teas found.</td></tr>';
        return;
    }

    teasTableBody.innerHTML = teas
        .map(
            (tea) => `
        <tr>
            <td><img class="thumb" src="${tea.image}" alt="${tea.name}"></td>
            <td>${tea.name}</td>
            <td>${tea.category}</td>
            <td>₹${Number(tea.price).toLocaleString('en-IN')}</td>
            <td>
                <button class="btn-sm" onclick='editTea(${JSON.stringify(tea)})'>Edit</button>
                <button class="btn-sm btn-danger" onclick="deleteTea('${tea._id}')">Delete</button>
            </td>
        </tr>`
        )
        .join('');
}

window.editTea = function (tea) {
    document.getElementById('tea-id').value = tea._id;
    document.getElementById('tea-name').value = tea.name;
    document.getElementById('tea-price').value = tea.price;
    document.getElementById('tea-category').value = tea.category;
    document.getElementById('tea-tag').value = tea.tag || '';
    document.getElementById('tea-image').value = tea.image;
    document.getElementById('tea-description').value = tea.description;

    teaFormTitle.textContent = 'Edit Tea';
    teaSubmitBtn.textContent = 'Update Tea';
    teaCancelBtn.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

function resetTeaForm() {
    teaForm.reset();
    document.getElementById('tea-id').value = '';
    teaFormTitle.textContent = 'Add New Tea';
    teaSubmitBtn.textContent = 'Add Tea';
    teaCancelBtn.classList.add('hidden');
}

teaCancelBtn.addEventListener('click', resetTeaForm);

teaForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('tea-id').value;
    const payload = {
        name: document.getElementById('tea-name').value.trim(),
        price: Number(document.getElementById('tea-price').value),
        category: document.getElementById('tea-category').value,
        tag: document.getElementById('tea-tag').value.trim() || 'FRESH',
        image: document.getElementById('tea-image').value.trim(),
        description: document.getElementById('tea-description').value.trim()
    };

    const url = id ? `/api/products/${id}` : '/api/products';
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
    });

    if (res.status === 401) {
        showLogin();
        return;
    }

    if (res.ok) {
        resetTeaForm();
        loadTeas();
    }
});

window.deleteTea = async function (id) {
    if (!confirm('Delete this tea?')) return;

    const res = await fetch(`/api/productss/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
    });

    if (res.status === 401) {
        showLogin();
        return;
    }

    if (res.ok) {
        loadTeas();
    }
};

async function loadMessages() {
    const res = await fetch('/api/contact', {
        headers: { Authorization: `Bearer ${adminToken}` }
    });

    if (res.status === 401) {
        showLogin();
        return;
    }

    const messages = await res.json();
    if (!messages.length) {
        messagesTableBody.innerHTML = '<tr><td colspan="5">No contact messages yet.</td></tr>';
        return;
    }

    messagesTableBody.innerHTML = messages
        .map(
            (m) => `
        <tr>
            <td>${m.name}</td>
            <td>${m.email}</td>
            <td>${m.phone || '-'}</td>
            <td>${m.message}</td>
            <td>${new Date(m.createdAt).toLocaleString()}</td>
        </tr>`
        )
        .join('');
}

if (adminToken) {
    showDashboard();
}
