
// Get HTML Elements

const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeDisplay = document.getElementById("totalIncome");
const totalExpensesDisplay = document.getElementById("totalExpenses");
const balanceDisplay = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");


// Load Transactions from LocalStorage

const loadTransactions = () => {
    try {
        const savedTransactions = JSON.parse(
            localStorage.getItem("transactions") || "[]"
        );

        if (!Array.isArray(savedTransactions)) {
            return [];
        }

        return savedTransactions.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.description === "string" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type) &&
            typeof item.category === "string" &&
            typeof item.date === "string"
        );

    } catch (error) {
        return [];
    }
};

let transactions = loadTransactions();


// Set Today's Date

const today = new Date();

dateInput.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");


// Format Currency

const formatCurrency = amount => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};


// Save Transactions

const saveTransactions = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};


// Add Transaction

form.addEventListener("submit", event => {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate Empty Fields

    if (!description || !amountInput.value ||
        !type || !category || !date) {

        errorMessage.textContent =
            "Please fill in all fields.";

        return;
    }

    // Validate Amount

    if (!Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Please enter a positive amount.";

        return;
    }

    // Create Transaction Object

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    // Add Transaction to Array

    transactions.push(transaction);

    // Save and Update

    saveTransactions();
    displayTransactions();

    // Clear Form

    form.reset();

    dateInput.value = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    errorMessage.textContent = "";

});


// Display Transactions

const displayTransactions = () => {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";

        emptyMessage.textContent =
            "No transactions yet. Add your first transaction!";

        transactionList.appendChild(emptyMessage);

        updateSummary();

        return;
    }

    // Display Every Transaction

    transactions.forEach(({ id, description, amount, type, category, date }) => {

        const transactionDiv = document.createElement("div");

        transactionDiv.className = `transaction ${type}`;

        // Transaction Information

        const infoDiv = document.createElement("div");

        infoDiv.className = "transaction-info";

        const heading = document.createElement("h3");

        heading.textContent = description;

        const categoryText = document.createElement("p");

        categoryText.textContent = `Category: ${category}`;

        const dateText = document.createElement("p");

        dateText.textContent = `Date: ${date}`;

        const amountText = document.createElement("p");

        amountText.className =
            `transaction-amount ${type}-text`;

        amountText.textContent =
            `${type === "income" ? "+" : "-"}${formatCurrency(amount)}`;

        // Delete Button

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.type = "button";

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${description}`
        );

        deleteButton.addEventListener("click", () => {
            deleteTransaction(id);
        });

        // Add Elements

        infoDiv.append(
            heading,
            categoryText,
            dateText,
            amountText
        );

        transactionDiv.append(
            infoDiv,
            deleteButton
        );

        transactionList.appendChild(transactionDiv);

    });

    updateSummary();

};


// Update Summary Cards

const updateSummary = () => {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const totalExpenses = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = totalIncome - totalExpenses;

    // Update HTML

    totalIncomeDisplay.textContent =
        formatCurrency(totalIncome);

    totalExpensesDisplay.textContent =
        formatCurrency(totalExpenses);

    balanceDisplay.textContent =
        formatCurrency(balance);

};


// Delete Transaction

const deleteTransaction = id => {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();

    displayTransactions();

};


// Initial Display

displayTransactions();
