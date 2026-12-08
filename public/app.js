const API = "/api/tasks";
const $ = (id) => document.getElementById(id);
let editingId = null;
let currentStatus = "";

async function request(url, options = {}) {
  const response = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Something went wrong");
  return result;
}
function showToast(message) {
  const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2300);
}
function openModal(task = null) {
  editingId = task?._id || null;
  $("modalTitle").textContent = task ? "Edit task" : "Create a task";
  $("titleInput").value = task?.title || "";
  $("descriptionInput").value = task?.description || "";
  $("taskStatus").value = task?.status || "Pending";
  $("taskPriority").value = task?.priority || "Medium";
  $("dueDateInput").value = task?.dueDate ? new Date(task.dueDate).toISOString().slice(0,10) : "";
  $("formError").textContent = "";
  $("taskModal").classList.remove("hidden");
  $("titleInput").focus();
}
function closeModal() { $("taskModal").classList.add("hidden"); $("taskForm").reset(); editingId = null; }
function dateLabel(date) {
  if (!date) return "No due date";
  return new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
async function loadStats() {
  const { data } = await request(`${API}/stats`);
  $("totalCount").textContent = data.total;
  $("pendingCount").textContent = data.pending;
  $("progressCount").textContent = data.inProgress;
  $("completedCount").textContent = data.completed;
}
async function loadTasks() {
  const params = new URLSearchParams();
  const search = $("searchInput").value.trim();
  const status = currentStatus || $("statusFilter").value;
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  if ($("priorityFilter").value) params.set("priority", $("priorityFilter").value);
  params.set("sort", $("sortFilter").value);
  const list = $("taskList");
  list.innerHTML = '<div class="loading">Loading tasks...</div>';
  try {
    const { data } = await request(`${API}?${params.toString()}`);
    if (!data.length) {
      list.innerHTML = '<div class="empty"><strong>No tasks found</strong>Add a task or change your filters to see your tasks here.</div>';
      return;
    }
    list.innerHTML = data.map(task => `
      <article class="task-row">
        <input class="task-check" type="checkbox" ${task.status === "Completed" ? "checked" : ""} aria-label="Mark completed" data-complete="${task._id}">
        <div class="task-info"><h3>${escapeHtml(task.title)}</h3><p>${escapeHtml(task.description || "No description added")}</p></div>
        <div class="task-meta">
          <span class="pill status-${task.status.replace(" ", "-")}">${task.status}</span>
          <span class="pill priority-${task.priority}">${task.priority}</span>
          <span class="due">${dateLabel(task.dueDate)}</span>
          <button class="icon-btn" title="Edit task" data-edit="${task._id}">✎</button>
          <button class="icon-btn" title="Delete task" data-delete="${task._id}">⌫</button>
        </div>
      </article>`).join("");
    list.querySelectorAll("[data-edit]").forEach(btn => btn.addEventListener("click", () => {
      const task = data.find(item => item._id === btn.dataset.edit); openModal(task);
    }));
    list.querySelectorAll("[data-delete]").forEach(btn => btn.addEventListener("click", () => deleteTask(btn.dataset.delete)));
    list.querySelectorAll("[data-complete]").forEach(box => box.addEventListener("change", () => {
      updateStatus(box.dataset.complete, box.checked ? "Completed" : "Pending");
    }));
  } catch (error) {
    list.innerHTML = `<div class="empty"><strong>Could not load tasks</strong>${escapeHtml(error.message)}. Check that the server and database are running.</div>`;
  }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
}
async function refresh() { await Promise.all([loadTasks(), loadStats()]); }
async function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  try { await request(`${API}/${id}`, { method: "DELETE" }); showToast("Task deleted"); refresh(); }
  catch (error) { showToast(error.message); }
}
async function updateStatus(id, status) {
  try { await request(`${API}/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }); showToast("Task updated"); refresh(); }
  catch (error) { showToast(error.message); }
}
$("taskForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = $("titleInput").value.trim();
  if (!title) { $("formError").textContent = "Please enter a task title."; return; }
  const payload = {
    title, description: $("descriptionInput").value.trim(),
    status: $("taskStatus").value, priority: $("taskPriority").value,
    dueDate: $("dueDateInput").value || null
  };
  try {
    await request(editingId ? `${API}/${editingId}` : API, {
      method: editingId ? "PATCH" : "POST", body: JSON.stringify(payload)
    });
    closeModal(); showToast(editingId ? "Task updated" : "Task created"); refresh();
  } catch (error) { $("formError").textContent = error.message; }
});
$("openModalBtn").addEventListener("click", () => openModal());
$("closeModalBtn").addEventListener("click", closeModal);
$("cancelBtn").addEventListener("click", closeModal);
$("taskModal").addEventListener("click", event => { if (event.target === $("taskModal")) closeModal(); });
["searchInput", "statusFilter", "priorityFilter", "sortFilter"].forEach(id => {
  $(id).addEventListener(id === "searchInput" ? "input" : "change", () => { currentStatus = ""; refresh(); });
});
$("allNav").addEventListener("click", () => {
  currentStatus = ""; $("statusFilter").value = ""; document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  $("allNav").classList.add("active"); refresh();
});
document.querySelectorAll("[data-status]").forEach(btn => btn.addEventListener("click", () => {
  currentStatus = btn.dataset.status; $("statusFilter").value = ""; document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  btn.classList.add("active"); refresh();
}));
refresh();
