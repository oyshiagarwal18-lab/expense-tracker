
const form = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionList = document.getElementById("transactionList");

const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filter");

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let editId = null;

// Set today's date automatically
dateInput.value = new Date().toISOString().split("T")[0];

// Save transactions in LocalStorage
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Format amount in Indian Rupees
function formatMoney(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Add or update transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!title || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editId !== null) {
        const transaction = transactions.find(item => item.id === editId);

        if (transaction) {
            transaction.title = title;
            transaction.amount = amount;
            transaction.type = type;
            transaction.category = category;
            transaction.date = date;
        }

        editId = null;
        form.querySelector("button[type='submit']").textContent =
            "Add Transaction";

    } else {
        const newTransaction = {
            id: Date.now().toString(),
            title: title,
            amount: amount,
            type: type,
            category: category,
            date: date
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    updateDashboard();
    form.reset();

    dateInput.value = new Date().toISOString().split("T")[0];
});

// Calculate dashboard totals
function updateDashboard() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(item) {
        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }
    });

    const balance = totalIncome - totalExpense;

    incomeElement.textContent = formatMoney(totalIncome);
    expenseElement.textContent = formatMoney(totalExpense);
    balanceElement.textContent = formatMoney(balance);

    displayTransactions();
}

// Display transactions
function displayTransactions() {
    transactionList.replaceChildren();

    const searchText = searchInput.value.toLowerCase();
    const filterValue = filterInput.value;

    const filteredTransactions = transactions
        .filter(function(item) {
            const matchesSearch =
                item.title.toLowerCase().includes(searchText) ||
                item.category.toLowerCase().includes(searchText);

            const matchesFilter =
                filterValue === "all" || item.type === filterValue;

            return matchesSearch && matchesFilter;
        })
        .sort(function(a, b) {
            return b.date.localeCompare(a.date) ||
                b.id.localeCompare(a.id);
        });

    if (filteredTransactions.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No transactions found.";
        transactionList.appendChild(message);
        return;
    }

    filteredTransactions.forEach(function(item) {
        const row = document.createElement("div");
        row.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const heading = document.createElement("h3");
        heading.textContent = item.title;

        const details = document.createElement("p");
        details.textContent =
            item.category + " • " + item.date;

        info.append(heading, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");
        amount.className = "transaction-amount " +
            (item.type === "income" ? "income-text" : "expense-text");

        amount.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatMoney(item.amount);

        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function() {
            editTransaction(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        actions.append(editButton, deleteButton);
        right.append(amount, actions);
        row.append(info, right);

        transactionList.appendChild(row);
    });
}

// Edit transaction
function editTransaction(id) {
    const item = transactions.find(transaction => transaction.id === id);

    if (!item) return;

    titleInput.value = item.title;
    amountInput.value = item.amount;
    typeInput.value = item.type;
    categoryInput.value = item.category;
    dateInput.value = item.date;

    editId = id;

    form.querySelector("button[type='submit']").textContent =
        "Update Transaction";

    form.scrollIntoView({ behavior: "smooth" });
}

// Delete transaction
function deleteTransaction(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    transactions = transactions.filter(item => item.id !== id);

    if (editId === id) {
        editId = null;
        form.reset();
        dateInput.value = new Date().toISOString().split("T")[0];
        form.querySelector("button[type='submit']").textContent =
            "Add Transaction";
    }

    saveTransactions();
    updateDashboard();
}

// Search transactions
searchInput.addEventListener("input", displayTransactions);

// Filter transactions
filterInput.addEventListener("change", displayTransactions);

// Initial dashboard display
updateDashboard();
