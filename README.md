# TaskManager Pro

TaskManager Pro es una aplicación web para la gestión de tareas en equipos de trabajo remotos.

El proyecto fue desarrollado con Angular para el frontend, Node.js con Express para el backend y SQLite como base de datos local. La aplicación permite administrar tareas mediante una interfaz web responsive conectada a una API REST.

## Funcionalidades implementadas

- Listado de tareas desde una API REST.
- Creación de tareas mediante formulario.
- Edición de tareas existentes.
- Eliminación de tareas.
- Cambio de estado entre pendiente y completada.
- Registro de fecha de creación.
- Registro de fecha de vencimiento.
- Cálculo automático del tiempo restante.
- Identificación visual de tareas vencidas.
- Alertas visuales para tareas próximas a vencer.
- Filtro por estado: pendiente, completada y vencida.
- Filtro por prioridad: baja, media y alta.
- Búsqueda por título o descripción.
- Informe visual de tareas completadas versus pendientes.
- Exportación de informe en formato CSV.
- Validaciones de formulario.
- Diseño responsive.
- API REST conectada a base de datos SQLite.
- Proyecto contenerizado con Docker.

## Tecnologías utilizadas

- Angular
- TypeScript
- Node.js
- Express
- SQLite
- Docker
- Git

## Estructura del proyecto

```txt
taskmanager-pro/
├── backend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── README.md
└── .gitignore