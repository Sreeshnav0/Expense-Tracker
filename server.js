const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'expenses.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
  }
}

function readExpenses() {
  ensureDataFile();
  const contents = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    return JSON.parse(contents);
  } catch (error) {
    return [];
  }
}

function writeExpenses(expenses) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));
}

app.get('/api/expenses', (req, res) => {
  const expenses = readExpenses();
  res.json(expenses);
});

app.post('/api/expenses', (req, res) => {
  const { description, amount, category, date } = req.body;
  if (!description || !amount || !category || !date) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const expenses = readExpenses();
  const newExpense = {
    id: Date.now().toString(),
    description: description.trim(),
    amount: Number(amount),
    category: category.trim(),
    date: new Date(date).toISOString().slice(0, 10)
  };

  expenses.push(newExpense);
  writeExpenses(expenses);

  res.status(201).json(newExpense);
});

app.delete('/api/expenses/:id', (req, res) => {
  const id = req.params.id;
  const expenses = readExpenses();
  const filtered = expenses.filter((expense) => expense.id !== id);

  if (filtered.length === expenses.length) {
    return res.status(404).json({ error: 'Expense not found.' });
  }

  writeExpenses(filtered);
  res.status(204).send();
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Expense tracker server is running on http://localhost:${PORT}`);
});
