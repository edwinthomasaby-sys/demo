const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const priorityInput = document.querySelector("#task-priority");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const clearCompleted = document.querySelector("#clear-completed");
const dateLabel = document.querySelector("#date");
const filters = document.querySelectorAll(".filter");
const progressBar = document.querySelector("#progress-bar");
const progressFill = document.querySelector("#progress-fill");
const progressLabel = document.querySelector("#progress-label");

let tasks = JSON.parse(localStorage.getItem("simple-tasks")) || [];
let activeFilter = "all";

dateLabel.textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric"
}).format(new Date());

function saveTasks() {
    localStorage.setItem("simple-tasks", JSON.stringify(tasks));
}

function updateCount() {
    const remaining = tasks.filter((task) => !task.done).length;
    const completed = tasks.length - remaining;
    const percentage = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

    count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
    progressFill.style.width = `${percentage}%`;
    progressBar.setAttribute("aria-valuenow", String(percentage));
    progressLabel.textContent = `${percentage}% complete`;
}

function renderTasks() {
    list.replaceChildren();

    const visibleTasks = tasks.filter((task) => {
        if (activeFilter === "active") return !task.done;
        if (activeFilter === "completed") return task.done;
        return true;
    });

    visibleTasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = `task${task.done ? " completed" : ""}`;

        const checkbox = document.createElement("button");
        checkbox.className = "check";
        checkbox.type = "button";
        checkbox.setAttribute("aria-label", task.done ? "Mark incomplete" : "Mark complete");
        checkbox.textContent = task.done ? "✓" : "";
        checkbox.addEventListener("click", () => {
            task.done = !task.done;
            saveTasks();
            renderTasks();
        });

        const content = document.createElement("div");
        content.className = "task-content";

        const text = document.createElement("span");
        text.className = "task-text";
        text.textContent = task.text;

        const priority = task.priority || "normal";
        const priorityLabel = {
            normal: "Normal",
            important: "Important",
            "very-important": "Very important"
        }[priority] || "Normal";
        const priorityBadge = document.createElement("span");
        priorityBadge.className = `priority-badge priority-${priority}`;
        priorityBadge.textContent = priorityLabel;
        content.append(text, priorityBadge);

        const remove = document.createElement("button");
        remove.className = "remove";
        remove.type = "button";
        remove.setAttribute("aria-label", `Delete ${task.text}`);
        remove.textContent = "×";
        remove.addEventListener("click", () => {
            tasks = tasks.filter((current) => current.id !== task.id);
            saveTasks();
            renderTasks();
        });

        item.append(checkbox, content, remove);
        list.append(item);
    });

    updateCount();
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();
    if (!text) return;

    tasks.unshift({
        id: crypto.randomUUID(),
        text,
        priority: priorityInput.value,
        done: false
    });

    input.value = "";
    saveTasks();
    renderTasks();
});

clearCompleted.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.done);
    saveTasks();
    renderTasks();
});

filters.forEach((filter) => {
    filter.addEventListener("click", () => {
        activeFilter = filter.dataset.filter;
        filters.forEach((button) => {
            const isActive = button === filter;
            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });
        renderTasks();
    });
});

renderTasks();