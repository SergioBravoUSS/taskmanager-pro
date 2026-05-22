const express = require("express");
const cors = require("cors");
const taskRoutes = require("./routes/task.routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "API TaskManager Pro funcionando correctamente",
    version: "1.0.0",
  });
});

app.use("/api/tasks", taskRoutes);

app.listen(PORT, () => {
  console.log(`Servidor backend ejecutándose en http://localhost:${PORT}`);
});
