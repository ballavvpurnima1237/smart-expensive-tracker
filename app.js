const LS_KEY = "purnima_expenses_v1";

const expenseForm = document.getElementById("expenseForm");
const titleEl = document.getElementById("title");
const amountEl = document.getElementById("amount");
const categoryEl = document.getElementById("category");
const dateEl = document.getElementById("date");

const totalAmountEl = document.getElementById("totalAmount");
const totalCountEl = document.getElementById("totalCount");
const listEl = document.getElementById("list");

const filterCategoryEl = document.getElementById("filterCategory");
const searchEl = document.getElementById("search");
const clearAllBtn = document.getElementById("clearAll");

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

dateEl.value = todayISO();

function loadExpenses() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveExpenses(expenses) {
  localStorage.setItem(LS_KEY, JSON.stringify(expenses));
}

let expenses = loadExpenses();

function formatINR(n) {
  const num = Number(n) || 0;
  return "₹" + num.toLocaleString("en-IN");
}

function getFilteredExpenses() {
  const cat = filterCategoryEl.value;
  const q = searchEl.value.trim().toLowerCase();

  return expenses.filter(e => {
    const catOk = (cat === "All") ? true : e.category === cat;
    const searchOk = q ? e.title.toLowerCase().includes(q) : true;
    return catOk && searchOk;
  });
}

function render() {
  const filtered = getFilteredExpenses();

  // totals based on ALL expenses (not filtered)
  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  totalAmountEl.textContent = formatINR(total);
  totalCountEl.textContent = String(expenses.length);

  listEl.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "tr";
    empty.innerHTML = `<div></div><div style="grid-column: 2 / -1; opacity:.75;">No expenses found.</div>`;
    listEl.appendChild(empty);
    return;
  }

  filtered.forEach((e, idx) => {
    const row = document.createElement("div");
    row.className = "tr";
    row.innerHTML = `
      <div>${idx + 1}</div>
      <div>${escapeHTML(e.title)}</div>
      <div><span class="badge">${escapeHTML(e.category)}</span></div>
      <div>${escapeHTML(e.date)}</div>
      <div class="right">${formatINR(e.amount)}</div>
      <div class="right">
        <button class="del" data-id="${e.id}">Delete</button>
      </div>
    `;
    listEl.appendChild(row);
  });
}

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

expenseForm.addEventListener("submit", (ev) => {
  ev.preventDefault();

  const title = titleEl.value.trim();
  const amount = Number(amountEl.value);
  const category = categoryEl.value;
  const date = dateEl.value;

  if (!title) return alert("Please enter title");
  if (!amount || amount <= 0) return alert("Please enter valid amount");
  if (!date) return alert("Please select date");

  const newExpense = {
    id: crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title,
    amount,
    category,
    date
  };

  expenses.unshift(newExpense);
  saveExpenses(expenses);

  titleEl.value = "";
  amountEl.value = "";
  categoryEl.value = "Food";
  dateEl.value = todayISO();

  render();
});

listEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("button.del");
  if (!btn) return;

  const id = btn.getAttribute("data-id");
  const ok = confirm("Delete this expense?");
  if (!ok) return;

  expenses = expenses.filter(e => e.id !== id);
  saveExpenses(expenses);
  render();
});

filterCategoryEl.addEventListener("change", render);
searchEl.addEventListener("input", render);

clearAllBtn.addEventListener("click", () => {
  if (expenses.length === 0) return alert("No data to clear.");
  const ok = confirm("Clear ALL expenses?");
  if (!ok) return;
  expenses = [];
  saveExpenses(expenses);
  render();
});

render();