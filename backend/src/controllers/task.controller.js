let tasks = [
  {
    id: 1,
    title: "Preparar prototipo TaskManager Pro",
    description:
      "Crear estructura inicial del proyecto con Angular y backend API REST.",
    status: "PENDIENTE",
    priority: "ALTA",
    createdAt: new Date().toISOString(),
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const getTasks = (req, res) => {
  res.json(tasks);
};

const getTaskById = (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return res.status(404).json({
      message: "Tarea no encontrada",
    });
  }

  res.json(task);
};

const createTask = (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  if (!title || !description || !priority || !dueDate) {
    return res.status(400).json({
      message:
        "Los campos title, description, priority y dueDate son obligatorios",
    });
  }

  if (title.trim().length < 3) {
    return res.status(400).json({
      message: "El título debe tener al menos 3 caracteres",
    });
  }

  if (description.trim().length < 5) {
    return res.status(400).json({
      message: "La descripción debe tener al menos 5 caracteres",
    });
  }

  const dueDateValue = new Date(dueDate);

  if (Number.isNaN(dueDateValue.getTime())) {
    return res.status(400).json({
      message: "La fecha de vencimiento no es válida",
    });
  }

  const newTask = {
    id: tasks.length > 0 ? Math.max(...tasks.map((task) => task.id)) + 1 : 1,
    title: title.trim(),
    description: description.trim(),
    status: status || "PENDIENTE",
    priority,
    createdAt: new Date().toISOString(),
    dueDate: dueDateValue.toISOString(),
  };

  tasks.push(newTask);

  res.status(201).json(newTask);
};

const updateTask = (req, res) => {
  const id = Number(req.params.id);
  const taskIndex = tasks.findIndex((item) => item.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({
      message: "Tarea no encontrada",
    });
  }

  const { title, description, status, priority, dueDate } = req.body;

  if (title !== undefined && title.trim().length < 3) {
    return res.status(400).json({
      message: "El título debe tener al menos 3 caracteres",
    });
  }

  if (description !== undefined && description.trim().length < 5) {
    return res.status(400).json({
      message: "La descripción debe tener al menos 5 caracteres",
    });
  }

  let parsedDueDate = tasks[taskIndex].dueDate;

  if (dueDate !== undefined) {
    const dueDateValue = new Date(dueDate);

    if (Number.isNaN(dueDateValue.getTime())) {
      return res.status(400).json({
        message: "La fecha de vencimiento no es válida",
      });
    }

    parsedDueDate = dueDateValue.toISOString();
  }

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    title: title !== undefined ? title.trim() : tasks[taskIndex].title,
    description:
      description !== undefined
        ? description.trim()
        : tasks[taskIndex].description,
    status: status !== undefined ? status : tasks[taskIndex].status,
    priority: priority !== undefined ? priority : tasks[taskIndex].priority,
    dueDate: parsedDueDate,
  };

  res.json(tasks[taskIndex]);
};

const deleteTask = (req, res) => {
  const id = Number(req.params.id);
  const taskIndex = tasks.findIndex((item) => item.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({
      message: "Tarea no encontrada",
    });
  }

  const deletedTask = tasks.splice(taskIndex, 1);

  res.json({
    message: "Tarea eliminada correctamente",
    task: deletedTask[0],
  });
};

const updateTaskStatus = (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return res.status(404).json({
      message: "Tarea no encontrada",
    });
  }

  const validStatuses = ["PENDIENTE", "COMPLETADA", "VENCIDA"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: "Estado inválido. Use PENDIENTE, COMPLETADA o VENCIDA",
    });
  }

  task.status = status;

  res.json(task);
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
};
