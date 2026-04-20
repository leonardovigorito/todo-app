let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
let filter = "todas";

// Fecha de hoy en header
document.getElementById("today-date").textContent = new Date().toLocaleDateString("es-MX", {
  weekday: "long", year: "numeric", month: "long", day: "numeric"
});

render();

// --- AGREGAR ---
document.getElementById("add-btn").addEventListener("click", addTask);
document.getElementById("task-input").addEventListener("keydown", e => { if (e.key === "Enter") addTask(); });

function addTask() {
  const text = document.getElementById("task-input").value.trim();
  if (!text) { shake(document.getElementById("task-input")); return; }
  tasks.unshift({
    id: Date.now(),
    text,
    done: false,
    priority: document.getElementById("priority-sel").value,
    due: document.getElementById("due-date").value
  });
  document.getElementById("task-input").value = "";
  document.getElementById("due-date").value = "";
  save(); render();
}

// --- FILTROS ---
document.querySelectorAll(".filter-btn[data-filter]").forEach(btn =>
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    document.querySelectorAll(".filter-btn[data-filter]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    render();
  })
);

document.getElementById("clear-done").addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  save(); render();
});

// --- RENDER ---
function render() {
  const list = document.getElementById("task-list");
  const empty = document.getElementById("empty");
  const visible = tasks.filter(t =>
    filter === "todas" ? true : filter === "pendientes" ? !t.done : t.done
  );

  list.innerHTML = visible.map(t => taskHTML(t)).join("");
  empty.classList.toggle("show", visible.length === 0);

  // stats
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  document.getElementById("stat-total").textContent = `${total} total`;
  document.getElementById("stat-done").textContent = `${done} hechas`;

  // progress
  const pct = total ? Math.round(done / total * 100) : 0;
  document.getElementById("progress-fill").style.width = pct + "%";
  document.getElementById("progress-text").textContent = pct + "%";
}

function taskHTML(t) {
  const today = new Date().toISOString().split("T")[0];
  const overdue = t.due && t.due < today && !t.done;
  const dueBadge = t.due
    ? `<span class="badge ${overdue ? "overdue" : "date"}"><i class="fas fa-calendar-alt"></i> ${formatDate(t.due)}</span>`
    : "";
  return `
    <li class="task-item ${t.done ? "done" : ""}" data-id="${t.id}">
      <button class="check-btn" onclick="toggle(${t.id})">
        ${t.done ? '<i class="fas fa-check"></i>' : ""}
      </button>
      <div class="task-body">
        <div class="task-text">${escapeHTML(t.text)}</div>
        <div class="task-meta">
          <span class="badge ${t.priority}">${t.priority}</span>
          ${dueBadge}
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn edit" onclick="editTask(${t.id})" title="Editar"><i class="fas fa-pen"></i></button>
        <button class="icon-btn del" onclick="deleteTask(${t.id})" title="Eliminar"><i class="fas fa-trash"></i></button>
      </div>
    </li>`;
}

// --- ACCIONES ---
function toggle(id) {
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); render(); }
}

function deleteTask(id) {
  const li = document.querySelector(`[data-id="${id}"]`);
  if (li) { li.style.opacity = "0"; li.style.transform = "translateX(30px)"; li.style.transition = "0.2s"; }
  setTimeout(() => { tasks = tasks.filter(t => t.id !== id); save(); render(); }, 200);
}

function editTask(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  const li = document.querySelector(`[data-id="${id}"]`);
  const textEl = li.querySelector(".task-text");
  const input = document.createElement("input");
  input.className = "edit-input";
  input.value = t.text;
  textEl.replaceWith(input);
  input.focus();
  input.select();
  const save_ = () => {
    const v = input.value.trim();
    if (v) t.text = v;
    save(); render();
  };
  input.addEventListener("blur", save_);
  input.addEventListener("keydown", e => { if (e.key === "Enter") input.blur(); if (e.key === "Escape") render(); });
}

// --- UTILS ---
function save() { localStorage.setItem("tasks", JSON.stringify(tasks)); }
function escapeHTML(s) { return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function formatDate(d) { return new Date(d + "T00:00:00").toLocaleDateString("es-MX", { month: "short", day: "numeric" }); }
function shake(el) {
  el.style.animation = "none";
  el.offsetHeight;
  el.style.animation = "shake 0.3s ease";
  el.style.borderColor = "#ef4444";
  setTimeout(() => { el.style.animation = ""; el.style.borderColor = ""; }, 500);
}
