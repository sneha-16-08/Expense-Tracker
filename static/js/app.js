const API_URL = "/api/expenses";

let expenses = [];

async function loadExpenses() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load expenses");
        }

        expenses = await response.json();

        displayExpenses(expenses);
        updateDashboard(expenses);

    } catch (error) {
        console.error("Error loading expenses:", error);
        alert("Unable to load expenses.");
    }
}

function displayExpenses(data) {
    const tableBody =
        document.getElementById("expenseTableBody");

    tableBody.innerHTML = "";

    if (data.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    No expenses found
                </td>
            </tr>
        `;

        return;
    }

    data.forEach(expense => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${expense.id}</td>
            <td>${expense.title}</td>
            <td>${expense.category}</td>
            <td>₹${Number(expense.amount).toFixed(2)}</td>
            <td>${expense.date}</td>
            <td>${expense.description || ""}</td>
            <td>
                <button
                    type="button"
                    class="btn btn-warning btn-sm me-1"
                    onclick="editExpense(${expense.id})">
                    Edit
                </button>

                <button
                    type="button"
                    class="btn btn-danger btn-sm"
                    onclick="deleteExpense(${expense.id})">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

document
    .getElementById("expenseForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const expenseId =
            document.getElementById("expenseId").value;

        const expenseData = {
            title:
                document.getElementById("title").value.trim(),

            category:
                document.getElementById("category").value,

            amount:
                document.getElementById("amount").value,

            date:
                document.getElementById("date").value,

            description:
                document.getElementById("description").value.trim()
        };

        try {
            let response;

            if (expenseId) {
                response = await fetch(
                    `${API_URL}/${expenseId}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify(expenseData)
                    }
                );

            } else {
                response = await fetch(
                    API_URL,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify(expenseData)
                    }
                );
            }

            const result = await response.json();

            if (!response.ok) {
                alert(result.error || "Operation failed");
                return;
            }

            alert(result.message);

            resetForm();

            await loadExpenses();

        } catch (error) {
            console.error("Error:", error);
            alert("Something went wrong.");
        }
    });

function editExpense(id) {
    const expense =
        expenses.find(item => Number(item.id) === Number(id));

    if (!expense) {
        alert("Expense not found.");
        return;
    }

    document.getElementById("expenseId").value =
        expense.id;

    document.getElementById("title").value =
        expense.title;

    document.getElementById("category").value =
        expense.category;

    document.getElementById("amount").value =
        expense.amount;

    document.getElementById("date").value =
        expense.date;

    document.getElementById("description").value =
        expense.description || "";

    document.getElementById("formTitle").textContent =
        "Edit Expense";

    document.getElementById("submitButton").textContent =
        "Update Expense";

    document.getElementById("cancelButton").style.display =
        "inline-block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

async function deleteExpense(id) {
    const confirmDelete =
        confirm(
            "Are you sure you want to delete this expense?"
        );

    if (!confirmDelete) {
        return;
    }

    try {
        const response =
            await fetch(
                `${API_URL}/${id}`,
                {
                    method: "DELETE"
                }
            );

        const result =
            await response.json();

        if (!response.ok) {
            alert(
                result.error ||
                "Unable to delete expense."
            );

            return;
        }

        alert(result.message);

        await loadExpenses();

    } catch (error) {
        console.error("Delete error:", error);
        alert("Unable to delete expense.");
    }
}

function resetForm() {
    document
        .getElementById("expenseForm")
        .reset();

    document.getElementById("expenseId").value = "";

    document.getElementById("formTitle").textContent =
        "Add Expense";

    document.getElementById("submitButton").textContent =
        "Add Expense";

    document.getElementById("cancelButton").style.display =
        "none";
}

function updateDashboard(data) {
    const total =
        data.reduce(
            (sum, expense) =>
                sum + Number(expense.amount),
            0
        );

    const count =
        data.length;

    const highest =
        data.length > 0
            ? Math.max(
                ...data.map(
                    expense =>
                        Number(expense.amount)
                )
            )
            : 0;

    document.getElementById("totalExpenses")
        .textContent =
        `₹${total.toFixed(2)}`;

    document.getElementById("transactionCount")
        .textContent =
        count;

    document.getElementById("highestExpense")
        .textContent =
        `₹${highest.toFixed(2)}`;
}

document
    .getElementById("searchTitle")
    .addEventListener(
        "input",
        filterExpenses
    );

document
    .getElementById("filterCategory")
    .addEventListener(
        "change",
        filterExpenses
    );

function filterExpenses() {
    const searchText =
        document
            .getElementById("searchTitle")
            .value
            .trim()
            .toLowerCase();

    const selectedCategory =
        document
            .getElementById("filterCategory")
            .value;

    const filtered =
        expenses.filter(expense => {

            const title =
                String(expense.title || "")
                    .toLowerCase();

            const titleMatch =
                title.includes(searchText);

            const categoryMatch =
                selectedCategory === "" ||
                expense.category === selectedCategory;

            return titleMatch && categoryMatch;
        });

    displayExpenses(filtered);
}

function clearSearch() {
    document.getElementById("searchTitle").value = "";
    document.getElementById("filterCategory").value = "";
    displayExpenses(expenses);
}

loadExpenses();