import initSqlJs from 'sql.js'

const DB_KEY = 'gastos_db'

let db = null

async function init() {
  if (db) return db

  const SQL = await initSqlJs({
    locateFile: () => '/sql-wasm.wasm'
  })

  const saved = localStorage.getItem(DB_KEY)
  if (saved) {
    const buffer = Uint8Array.from(atob(saved), c => c.charCodeAt(0))
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
    db.run(`
      CREATE TABLE categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('expense', 'income'))
      );
      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL CHECK(type IN ('expense', 'income')),
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        category_id INTEGER,
        date TEXT NOT NULL,
        is_recurring INTEGER DEFAULT 0,
        recurring_until TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
      );
      INSERT INTO categories (name, type) VALUES
        ('Comida', 'expense'),
        ('Transporte', 'expense'),
        ('Servicios', 'expense'),
        ('Entretenimiento', 'expense'),
        ('Salud', 'expense'),
        ('Otros', 'expense'),
        ('Salario', 'income'),
        ('Freelance', 'income'),
        ('Inversiones', 'income'),
        ('Otros', 'income');
    `)
  }

  migrate()

  save()
  return db
}

function save() {
  if (!db) return
  const data = db.export()
  const binary = Array.from(data).map(b => String.fromCharCode(b)).join('')
  localStorage.setItem(DB_KEY, btoa(binary))
}

function migrate() {
  const columns = db.exec("PRAGMA table_info(transactions)")
  const colNames = columns[0].values.map(c => c[1])
  if (!colNames.includes('is_recurring')) {
    db.run("ALTER TABLE transactions ADD COLUMN is_recurring INTEGER DEFAULT 0")
    db.run("ALTER TABLE transactions ADD COLUMN recurring_until TEXT")
    save()
  }
}

export async function getCategories(type) {
  const database = await init()
  const stmt = database.prepare('SELECT * FROM categories WHERE type = ? ORDER BY name', [type])
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export async function getAllCategories() {
  const database = await init()
  const stmt = database.prepare('SELECT * FROM categories ORDER BY type, name')
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export async function addCategory(name, type) {
  const database = await init()
  database.run('INSERT INTO categories (name, type) VALUES (?, ?)', [name, type])
  save()
  return database.exec('SELECT last_insert_rowid()')[0].values[0][0]
}

export async function updateCategory(id, name) {
  const database = await init()
  database.run('UPDATE categories SET name = ? WHERE id = ?', [name, id])
  save()
}

export async function deleteCategory(id) {
  const database = await init()
  database.run('UPDATE transactions SET category_id = NULL WHERE category_id = ?', [id])
  database.run('DELETE FROM categories WHERE id = ?', [id])
  save()
}

export async function getTransactions(month, year) {
  const database = await init()
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  let endDate
  if (month === 12) {
    endDate = `${year + 1}-01-01`
  } else {
    endDate = `${year}-${String(month + 1).padStart(2, '0')}-01`
  }
  const monthKey = `${year}-${String(month).padStart(2, '0')}`

  const stmt = database.prepare(`
    SELECT t.*, c.name as category_name,
      CASE WHEN t.date >= ? AND t.date < ? THEN 0 ELSE 1 END as recurring_instance
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE (
      (t.date >= ? AND t.date < ?)
      OR
      (t.is_recurring = 1 AND t.date < ? AND (t.recurring_until IS NULL OR t.recurring_until >= ?))
    )
    ORDER BY recurring_instance ASC, t.date DESC, t.id DESC
  `, [startDate, endDate, startDate, endDate, endDate, monthKey])
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export async function getAllTransactions() {
  const database = await init()
  const stmt = database.prepare(`
    SELECT t.*, c.name as category_name
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    ORDER BY t.date DESC, t.id DESC
  `)
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export async function addTransaction({ type, description, amount, category_id, date, is_recurring, recurring_until }) {
  const database = await init()
  database.run(
    'INSERT INTO transactions (type, description, amount, category_id, date, is_recurring, recurring_until) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [type, description, amount, category_id || null, date, is_recurring ? 1 : 0, recurring_until || null]
  )
  save()
  return database.exec('SELECT last_insert_rowid()')[0].values[0][0]
}

export async function updateTransaction(id, { type, description, amount, category_id, date, is_recurring, recurring_until }) {
  const database = await init()
  database.run(
    'UPDATE transactions SET type = ?, description = ?, amount = ?, category_id = ?, date = ?, is_recurring = ?, recurring_until = ? WHERE id = ?',
    [type, description, amount, category_id || null, date, is_recurring ? 1 : 0, recurring_until || null, id]
  )
  save()
}

export async function getRecurringTransactions() {
  const database = await init()
  const stmt = database.prepare(`
    SELECT t.*, c.name as category_name
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.is_recurring = 1
    ORDER BY t.description ASC
  `)
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export async function updateRecurringUntil(id, recurring_until) {
  const database = await init()
  database.run('UPDATE transactions SET recurring_until = ? WHERE id = ?', [recurring_until || null, id])
  save()
}

export async function deleteTransaction(id) {
  const database = await init()
  database.run('DELETE FROM transactions WHERE id = ?', [id])
  save()
}

export async function getExpensesByCategory(month, year) {
  const database = await init()
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  let endDate
  if (month === 12) {
    endDate = `${year + 1}-01-01`
  } else {
    endDate = `${year}-${String(month + 1).padStart(2, '0')}-01`
  }
  const monthKey = `${year}-${String(month).padStart(2, '0')}`

  const stmt = database.prepare(`
    SELECT COALESCE(c.name, 'Sin categoría') as category_name, SUM(t.amount) as total
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.type = 'expense' AND (
      (t.date >= ? AND t.date < ?)
      OR
      (t.is_recurring = 1 AND t.date < ? AND (t.recurring_until IS NULL OR t.recurring_until >= ?))
    )
    GROUP BY t.category_id
    ORDER BY total DESC
  `, [startDate, endDate, endDate, monthKey])
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export async function getMonthlySummary(month, year) {
  const database = await init()
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  let endDate
  if (month === 12) {
    endDate = `${year + 1}-01-01`
  } else {
    endDate = `${year}-${String(month + 1).padStart(2, '0')}-01`
  }
  const monthKey = `${year}-${String(month).padStart(2, '0')}`

  const stmt = database.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense
    FROM transactions
    WHERE (
      (date >= ? AND date < ?)
      OR
      (is_recurring = 1 AND date < ? AND (recurring_until IS NULL OR recurring_until >= ?))
    )
  `, [startDate, endDate, endDate, monthKey])
  stmt.step()
  const result = stmt.getAsObject()
  stmt.free()
  return result
}
