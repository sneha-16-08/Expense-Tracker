from flask import Flask, request, jsonify, render_template
import sqlite3

app = Flask(__name__)

DATABASE = "expenses.db"

def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection

def create_table():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            amount REAL NOT NULL,
            date TEXT NOT NULL,
            description TEXT
        )
    """)

    connection.commit()
    connection.close()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/expenses", methods=["POST"])
def add_expense():

    data = request.get_json()

    title = data.get("title")
    category = data.get("category")
    amount = data.get("amount")
    date = data.get("date")
    description = data.get("description", "")

    if not title or not title.strip():
        return jsonify({
            "error": "Title cannot be empty"
        }), 400

    if not category or not category.strip():
        return jsonify({
            "error": "Category cannot be empty"
        }), 400

    if amount is None:
        return jsonify({
            "error": "Amount is required"
        }), 400

    try:
        amount = float(amount)
    except (ValueError, TypeError):
        return jsonify({
            "error": "Amount must be a number"
        }), 400

    if amount <= 0:
        return jsonify({
            "error": "Amount must be greater than 0"
        }), 400

    if not date or not date.strip():
        return jsonify({
            "error": "Date is mandatory"
        }), 400

    connection = get_db_connection()

    cursor = connection.execute("""
        INSERT INTO expenses
        (title, category, amount, date, description)
        VALUES (?, ?, ?, ?, ?)
    """, (
        title.strip(),
        category.strip(),
        amount,
        date.strip(),
        description
    ))

    connection.commit()

    expense_id = cursor.lastrowid

    connection.close()

    return jsonify({
        "message": "Expense added successfully",
        "expense_id": expense_id
    }), 201

@app.route("/api/expenses", methods=["GET"])
def get_all_expenses():

    connection = get_db_connection()

    expenses = connection.execute("""
        SELECT * FROM expenses
        ORDER BY id DESC
    """).fetchall()

    connection.close()

    return jsonify([
        dict(expense)
        for expense in expenses
    ]), 200

@app.route("/api/expenses/<int:id>", methods=["GET"])
def get_expense(id):

    connection = get_db_connection()

    expense = connection.execute("""
        SELECT * FROM expenses
        WHERE id = ?
    """, (id,)).fetchone()

    connection.close()

    if expense is None:
        return jsonify({
            "error": "Expense not found"
        }), 404

    return jsonify(dict(expense)), 200

@app.route("/api/expenses/<int:id>", methods=["PUT"])
def update_expense(id):

    data = request.get_json()

    title = data.get("title")
    category = data.get("category")
    amount = data.get("amount")
    date = data.get("date")
    description = data.get("description", "")

    if not title or not title.strip():
        return jsonify({
            "error": "Title cannot be empty"
        }), 400

    if not category or not category.strip():
        return jsonify({
            "error": "Category cannot be empty"
        }), 400

    if amount is None:
        return jsonify({
            "error": "Amount is required"
        }), 400

    try:
        amount = float(amount)
    except (ValueError, TypeError):
        return jsonify({
            "error": "Amount must be a number"
        }), 400

    if amount <= 0:
        return jsonify({
            "error": "Amount must be greater than 0"
        }), 400

    if not date or not date.strip():
        return jsonify({
            "error": "Date is mandatory"
        }), 400

    connection = get_db_connection()

    existing_expense = connection.execute("""
        SELECT * FROM expenses
        WHERE id = ?
    """, (id,)).fetchone()

    if existing_expense is None:

        connection.close()

        return jsonify({
            "error": "Expense not found"
        }), 404

    connection.execute("""
        UPDATE expenses
        SET title = ?,
            category = ?,
            amount = ?,
            date = ?,
            description = ?
        WHERE id = ?
    """, (
        title.strip(),
        category.strip(),
        amount,
        date.strip(),
        description,
        id
    ))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Expense updated successfully"
    }), 200

@app.route("/api/expenses/<int:id>", methods=["DELETE"])
def delete_expense(id):

    connection = get_db_connection()

    existing_expense = connection.execute("""
        SELECT * FROM expenses
        WHERE id = ?
    """, (id,)).fetchone()

    if existing_expense is None:

        connection.close()

        return jsonify({
            "error": "Expense not found"
        }), 404

    connection.execute("""
        DELETE FROM expenses
        WHERE id = ?
    """, (id,))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Expense deleted successfully"
    }), 200

if __name__ == "__main__":
    create_table()
    app.run(debug=True)