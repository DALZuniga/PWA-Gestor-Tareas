import { addTask, getAllTasks, toggleTaskStatus, deleteTask } from "../db/indexedDB.js";
import { showNotification } from "../utils/notifications.js";

export function HomePage() {
  const container = document.createElement("div");
  container.className = "home-page fade-in";

  container.innerHTML = `
    <section class="hero">
      <h1 class="app-title">Bloc de notas</h1>
      <p class="app-subtitle">Tu lista de tareas, rápida, elegante y offline.</p>
    </section>

    <section class="card slide-in">
      <h2>Nueva tarea</h2>
      <form id="taskForm" class="task-form">
        <div class="field">
          <label for="title">Título</label>
          <input id="title" name="title" type="text" placeholder="Ej. Enviar reporte" required />
        </div>
        <div class="field">
          <label for="description">Descripción</label>
          <textarea id="description" name="description" rows="2" placeholder="Detalles opcionales..."></textarea>
        </div>
        <button class="primary-btn" type="submit">Agregar</button>
      </form>
    </section>

    <section class="card task-list-card">
      <h2>Tareas</h2>
      <div id="taskList" class="task-list">
        <p class="empty-text">No hay tareas todavía. Agrega una para empezar.</p>
      </div>
    </section>
  `;

  // REFERENCIAS
  const form = container.querySelector("#taskForm");
  const taskListEl = container.querySelector("#taskList");

  // ➤ AGREGAR TAREA
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = form.title.value.trim();
    const description = form.description.value.trim();

    if (!title) return;

    await addTask({ title, description });

    // Notificación al agregar
    showNotification("Tarea agregada", `“${title}” fue añadida a tu lista.`);

    form.reset();
    await renderTasks();
  });

  // ➤ RENDERIZAR LISTA DE TAREAS
  async function renderTasks() {
    const tasks = await getAllTasks();

    taskListEl.innerHTML = "";

    if (!tasks.length) {
      taskListEl.innerHTML = `<p class="empty-text">No hay tareas. Disfruta la paz... o agrega una nueva 😈</p>`;
      return;
    }

    tasks
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .forEach((task) => {
        const item = document.createElement("div");
        item.className = `task-item ${task.status === "done" ? "done" : ""}`;

        item.innerHTML = `
          <div class="task-main">
            <h3>${task.title}</h3>
            ${task.description ? `<p>${task.description}</p>` : ""}
          </div>
          <div class="task-actions">
            <button class="task-btn toggle">
              ${task.status === "done" ? "Reabrir" : "Completar"}
            </button>
            <button class="task-btn delete">Eliminar</button>
          </div>
        `;

        // ➤ COMPLETAR / REABRIR TAREA
        item.querySelector(".toggle").addEventListener("click", async () => {
          
          // Vibración
          if (navigator.vibrate) {
            if (task.status === "pending") {
              navigator.vibrate([20, 30, 20]); // completar
            } else {
              navigator.vibrate(20); // reabrir
            }
          }

          // Notificación correspondiente
          if (task.status === "pending") {
            showNotification("Tarea completada", `Has completado: ${task.title}`);
          } else {
            showNotification("Tarea reabierta", `${task.title} regresó como pendiente`);
          }

          await toggleTaskStatus(task.id);
          await renderTasks();
        });

        // ➤ ELIMINAR TAREA
        item.querySelector(".delete").addEventListener("click", async () => {
          if (navigator.vibrate) navigator.vibrate([40, 50, 40]);

          showNotification("Tarea eliminada", `${task.title} ha sido eliminada`);

          await deleteTask(task.id);
          await renderTasks();
        });

        taskListEl.appendChild(item);
      });
  }

  // Render inicial
  renderTasks();

  return container;
}
