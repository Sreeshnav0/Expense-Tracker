const expenseList = document.getElementById('expense-list');
const totalField = document.getElementById('total');
const emptyMessage = document.getElementById('empty-message');
const form = document.getElementById('expense-form');

async function fetchExpenses() {
  const response = await fetch('/api/expenses');
  return response.json();
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
}

function renderExpenses(expenses) {
  expenseList.innerHTML = '';
  if (expenses.length === 0) {
    emptyMessage.style.display = 'block';
    totalField.textContent = 'Total: $0.00';
    return;
  }

  emptyMessage.style.display = 'none';
  const total = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  totalField.textContent = `Total: ${formatCurrency(total)}`;

  expenses.forEach((expense) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${expense.description}</td>
      <td>${expense.category}</td>
      <td>${expense.date}</td>
      <td>${formatCurrency(expense.amount)}</td>
      <td><button class="delete-btn" data-id="${expense.id}">Delete</button></td>
    `;
    expenseList.appendChild(row);
  });
}

async function loadExpenses() {
  const expenses = await fetchExpenses();
  renderExpenses(expenses);
}

async function addExpense(data) {
  await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  await loadExpenses();
}

async function deleteExpense(id) {
  await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
  await loadExpenses();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const description = document.getElementById('description').value;
  const amount = document.getElementById('amount').value;
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;

  if (!description || !amount || !category || !date) {
    return;
  }

  await addExpense({ description, amount, category, date });
  form.reset();
});

expenseList.addEventListener('click', async (event) => {
  const button = event.target.closest('.delete-btn');
  if (!button) return;
  const id = button.dataset.id;
  await deleteExpense(id);
});

loadExpenses();
