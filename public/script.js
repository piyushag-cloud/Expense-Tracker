const API_URL = '/api/expenses';

// DOM Elements
const expenseList = document.getElementById('expense-list');
const totalAmountEl = document.getElementById('total-amount');
const incomeAmountEl = document.getElementById('income-amount');
const balanceAmountEl = document.getElementById('balance-amount');
const modal = document.getElementById('expense-modal');
const addBtn = document.getElementById('add-expense-btn');
const closeBtn = document.querySelector('.close-btn');
const expenseForm = document.getElementById('expense-form');
const modalTitle = document.getElementById('modal-title');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');

let expenses = [];

// Check Auth
const userId = localStorage.getItem('userId');
if (!userId) {
    window.location.href = 'login.html';
}

// Fetch Expenses
async function fetchExpenses() {
    try {
        const res = await fetch(API_URL, {
            headers: { 'X-User-Id': userId }
        });
        if (res.status === 401) {
            logout();
            return;
        }
        expenses = await res.json();
        renderExpenses();
    } catch (err) {
        console.error('Error fetching expenses:', err);
    }
}

function logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    window.location.href = 'login.html';
}

// Render Expenses
function renderExpenses() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;

    const filtered = expenses.filter(e => {
        const matchesSearch = e.title.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || e.category === category;
        return matchesSearch && matchesCategory;
    });

    expenseList.innerHTML = '';
    let totalExpense = 0;
    let totalIncome = 0;

    filtered.forEach(e => {
        if (e.type === 'income') {
            totalIncome += e.amount;
        } else {
            totalExpense += e.amount;
        }

        const el = document.createElement('div');
        el.className = 'expense-item';
        el.style.borderLeft = e.type === 'income' ? '4px solid #2ecc71' : '4px solid #e74c3c';
        el.innerHTML = `
            <div class="expense-info">
                <div class="category-icon" style="background-color: ${e.type === 'income' ? '#e8f8f5' : '#fdebd0'}">
                    ${getCategoryIcon(e.category)}
                </div>
                <div class="expense-details">
                    <h4>${e.title}</h4>
                    <p>${e.date} • ${e.category} <span style="font-size: 0.8em; color: #7f8c8d; text-transform: capitalize;">(${e.type || 'expense'})</span></p>
                </div>
            </div>
            <div class="expense-actions">
                <span class="amount" style="color: ${e.type === 'income' ? '#2ecc71' : '#e74c3c'}">
                    ${e.type === 'income' ? '+' : '-'}$${e.amount.toFixed(2)}
                </span>
                <button class="action-btn edit-btn" onclick="openEditModal(${e.id})">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="action-btn delete-btn" onclick="deleteExpense(${e.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        expenseList.appendChild(el);
    });

    totalAmountEl.textContent = `$${totalExpense.toFixed(2)}`;
    incomeAmountEl.textContent = `$${totalIncome.toFixed(2)}`;
    balanceAmountEl.textContent = `$${(totalIncome - totalExpense).toFixed(2)}`;
}

function getCategoryIcon(category) {
    const icons = {
        'Food': '<i class="fa-solid fa-utensils"></i>',
        'Transport': '<i class="fa-solid fa-car"></i>',
        'Utilities': '<i class="fa-solid fa-bolt"></i>',
        'Entertainment': '<i class="fa-solid fa-film"></i>',
        'Food': '<i class="fa-solid fa-utensils"></i>',
        'Transport': '<i class="fa-solid fa-car"></i>',
        'Utilities': '<i class="fa-solid fa-bolt"></i>',
        'Entertainment': '<i class="fa-solid fa-film"></i>',
        'Salary': '<i class="fa-solid fa-money-bill-wave"></i>',
        'Freelance': '<i class="fa-solid fa-laptop-code"></i>',
        'Investment': '<i class="fa-solid fa-chart-line"></i>',
        'Other': '<i class="fa-solid fa-circle-notch"></i>'
    };
    return icons[category] || icons['Other'];
}

// Add/Edit Expense
expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('expense-id').value;
    const type = document.getElementById('type').value;
    const title = document.getElementById('title').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    // --- 20% Limit Check ---
    if (type === 'expense') {
        let totalIncome = 0;
        let currentTotalExpense = 0;

        expenses.forEach(e => {
            if (e.type === 'income') {
                totalIncome += e.amount;
            } else {
                // If editing, exclude the current expense from the total
                if (id && e.id === parseInt(id)) return;
                currentTotalExpense += e.amount;
            }
        });

        const projectedTotalExpense = currentTotalExpense + amount;
        const limit = totalIncome * 0.20;

        if (projectedTotalExpense > limit) {
            alert(`Expense limit exceeded! You can only spend 20% of your income ($${limit.toFixed(2)}). Current total would be $${projectedTotalExpense.toFixed(2)}.`);
            return;
        }
    }
    // -----------------------

    const expense = { type, title, amount, category, date };
    if (id) expense.id = parseInt(id); // Ensure ID is int

    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(API_URL, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': userId
            },
            body: JSON.stringify(expense)
        });

        if (res.ok) {
            closeModal();
            fetchExpenses();
        }
    } catch (err) {
        console.error('Error saving expense:', err);
    }
});

// Delete Expense
async function deleteExpense(id) {
    if (!confirm('Are you sure you want to delete this expense?')) return;

    try {
        const res = await fetch(`${API_URL}?id=${id}`, {
            method: 'DELETE',
            headers: { 'X-User-Id': userId }
        });
        if (res.ok) {
            fetchExpenses();
        }
    } catch (err) {
        console.error('Error deleting expense:', err);
    }
}

// Modal Handling
function openModal() {
    modal.classList.add('active');
    expenseForm.reset();
    document.getElementById('expense-id').value = '';
    document.getElementById('type').value = 'expense'; // Default
    modalTitle.textContent = 'Add New Transaction';
    document.getElementById('date').valueAsDate = new Date();
}

window.openEditModal = (id) => {
    const expense = expenses.find(e => e.id === id);
    if (!expense) return;

    document.getElementById('expense-id').value = expense.id;
    document.getElementById('type').value = expense.type || 'expense';
    document.getElementById('title').value = expense.title;
    document.getElementById('amount').value = expense.amount;
    document.getElementById('category').value = expense.category;
    document.getElementById('date').value = expense.date;

    modalTitle.textContent = 'Edit Transaction';
    modal.classList.add('active');
};

function closeModal() {
    modal.classList.remove('active');
}

addBtn.addEventListener('click', openModal);
closeBtn.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// Filters
searchInput.addEventListener('input', renderExpenses);
categoryFilter.addEventListener('change', renderExpenses);

// Init
fetchExpenses();
