const TaskModel = require("../models/task.model");

const validStatuses = ["PENDIENTE", "COMPLETADA", "VENCIDA"];
const validPriorities = ["BAJA", "MEDIA", "ALTA"];

const validateTaskData = (
  { title, description, status, priority, dueDate },
  isUpdate = false,
) => {
  if (!isUpdate && (!title || !description || !priority || !dueDate)) {
    return "Los campos title, description, priority y dueDate son obligatorios";
  }

  if (title !== undefined && title.trim().length < 3) {
    return "El título debe tener al menos 3 caracteres";
  }

  if (description !== undefined && description.trim().length < 5) {
    return "La descripción debe tener al menos 5 caracteres";
  }

  if (status !== undefined && !validStatuses.includes(status)) {
    return "Estado inválido. Use PENDIENTE, COMPLETADA o VENCIDA";
  }

  if (priority !== undefined && !validPriorities.includes(priority)) {
    return "Prioridad inválida. Use BAJA, MEDIA o ALTA";
  }

  if (dueDate !== undefined) {
    const dueDateValue = new Date(dueDate);

    if (Number.isNaN(dueDateValue.getTime())) {
      return "La fecha de vencimiento no es válida";
    }
  }

  return null;
};

const getTasks = async (req, res) => {
  try {
    const tasks = await TaskModel.getAllTasks();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener tareas",
      error: error.message,
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const task = await TaskModel.getTaskById(id);

    if (!task) {
      return res.status(404).json({
        message: "Tarea no encontrada",
      });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener la tarea",
      error: error.message,
    });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    const validationError = validateTaskData({
      title,
      description,
      status,
      priority,
      dueDate,
    });

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const dueDateValue = new Date(dueDate).toISOString();

    const newTask = await TaskModel.createTask({
      title: title.trim(),
      description: description.trim(),
      status: status || "PENDIENTE",
      priority,
      dueDate: dueDateValue,
    });

    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({
      message: "Error al crear la tarea",
      error: error.message,
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const currentTask = await TaskModel.getTaskById(id);

    if (!currentTask) {
      return res.status(404).json({
        message: "Tarea no encontrada",
      });
    }

    const { title, description, status, priority, dueDate } = req.body;

    const validationError = validateTaskData(
      {
        title,
        description,
        status,
        priority,
        dueDate,
      },
      true,
    );

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const updatedData = {
      title: title !== undefined ? title.trim() : currentTask.title,
      description:
        description !== undefined
          ? description.trim()
          : currentTask.description,
      status: status !== undefined ? status : currentTask.status,
      priority: priority !== undefined ? priority : currentTask.priority,
      dueDate:
        dueDate !== undefined
          ? new Date(dueDate).toISOString()
          : currentTask.dueDate,
    };

    await TaskModel.updateTask(id, updatedData);

    const updatedTask = await TaskModel.getTaskById(id);

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({
      message: "Error al actualizar la tarea",
      error: error.message,
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const currentTask = await TaskModel.getTaskById(id);

    if (!currentTask) {
      return res.status(404).json({
        message: "Tarea no encontrada",
      });
    }

    await TaskModel.deleteTask(id);

    res.json({
      message: "Tarea eliminada correctamente",
      task: currentTask,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al eliminar la tarea",
      error: error.message,
    });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Estado inválido. Use PENDIENTE, COMPLETADA o VENCIDA",
      });
    }

    const currentTask = await TaskModel.getTaskById(id);

    if (!currentTask) {
      return res.status(404).json({
        message: "Tarea no encontrada",
      });
    }

    await TaskModel.updateTaskStatus(id, status);

    const updatedTask = await TaskModel.getTaskById(id);

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({
      message: "Error al actualizar el estado de la tarea",
      error: error.message,
    });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
};
