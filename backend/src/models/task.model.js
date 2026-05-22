const db = require("../database/database");

const getAllTasks = () => {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM tasks ORDER BY id DESC", [], (error, rows) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(rows);
    });
  });
};

const getTaskById = (id) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM tasks WHERE id = ?", [id], (error, row) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(row);
    });
  });
};

const createTask = ({ title, description, status, priority, dueDate }) => {
  return new Promise((resolve, reject) => {
    const createdAt = new Date().toISOString();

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
      [title, description, status || "PENDIENTE", priority, createdAt, dueDate],
      function (error) {
        if (error) {
          reject(error);
          return;
        }

        resolve({
          id: this.lastID,
          title,
          description,
          status: status || "PENDIENTE",
          priority,
          createdAt,
          dueDate,
        });
      },
    );
  });
};

const updateTask = (id, { title, description, status, priority, dueDate }) => {
  return new Promise((resolve, reject) => {
    db.run(
      `
        UPDATE tasks
        SET title = ?,
            description = ?,
            status = ?,
            priority = ?,
            dueDate = ?
        WHERE id = ?
      `,
      [title, description, status, priority, dueDate, id],
      function (error) {
        if (error) {
          reject(error);
          return;
        }

        resolve({
          changes: this.changes,
        });
      },
    );
  });
};

const deleteTask = (id) => {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM tasks WHERE id = ?", [id], function (error) {
      if (error) {
        reject(error);
        return;
      }

      resolve({
        changes: this.changes,
      });
    });
  });
};

const updateTaskStatus = (id, status) => {
  return new Promise((resolve, reject) => {
    db.run(
      "UPDATE tasks SET status = ? WHERE id = ?",
      [status, id],
      function (error) {
        if (error) {
          reject(error);
          return;
        }

        resolve({
          changes: this.changes,
        });
      },
    );
  });
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
};
