const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const clearCompleted = document.querySelector("#clear-completed");
const dateLabel = document.querySelector("#date");

let tasks = JSON.parse(localStorage.getItem("simple-tasks")) || [];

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
    count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
}

function renderTasks() {
    list.replaceChildren();

    tasks.forEach((task) => {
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

        const text = document.createElement("span");
        text.className = "task-text";
        text.textContent = task.text;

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

        item.append(checkbox, text, remove);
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

renderTasks();