const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const dataDir = path.join(__dirname, "../../data");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "taskmanager.sqlite");

const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error("Error al conectar con SQLite:", error.message);
    return;
  }

  console.log("Base de datos SQLite conectada correctamente.");
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDIENTE',
      priority TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      dueDate TEXT NOT NULL
    )
  `);

  db.get("SELECT COUNT(*) AS total FROM tasks", (error, row) => {
    if (error) {
      console.error("Error al contar tareas:", error.message);
      return;
    }

    if (row.total === 0) {
      db.run(
        `
          INSERT INTO tasks (
            title,
            description,
            status,
            priority,
            createdAt,
            dueDate
          ) VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          "Preparar prototipo TaskManager Pro",
          "Crear estructura inicial del proyecto con Angular, backend API REST y SQLite.",
          "PENDIENTE",
          "ALTA",
          new Date().toISOString(),
          new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        ],
      );
    }
  });
});

module.exports = db;
