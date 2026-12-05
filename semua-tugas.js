
// Ambil elemen HTML
const allTaskContainer = document.getElementById("all-task-container");
const taskCount = document.getElementById("task-count");
const searchInput = document.getElementById("search-all-task");
const filterButtons = document.querySelectorAll("[data-filter]");

// Ambil data dari LocalStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "Semua";

// Tampilkan semua tugas
function renderAllTasks() {
    allTaskContainer.innerHTML = "";

    const keyword = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(keyword);

        let matchesFilter = true;

        if (currentFilter === "Belum Selesai") {
            matchesFilter = !task.completed;
        }

        if (currentFilter === "Selesai") {
            matchesFilter = task.completed;
        }

        return matchesSearch && matchesFilter;
    });

    taskCount.textContent = filteredTasks.length;

    if (filteredTasks.length === 0) {
        allTaskContainer.innerHTML = `
            <div class="empty-state">
                Belum ada tugas yang ditemukan.
            </div>
        `;
        return;
    }

    filteredTasks.forEach(task => {
        const taskElement = document.createElement("div");
        taskElement.className = "task-item";

        // Informasi tugas
        const info = document.createElement("div");
        info.className = "task-info";

        // Checkbox status
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        // Detail tugas
        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.textContent = task.title;

        if (task.completed) {
            title.classList.add("task-completed");
        }

        // Informasi tambahan
        const meta = document.createElement("div");
        meta.className = "task-meta";

        const category = document.createElement("span");
        category.textContent = task.category;

        const date = document.createElement("span");
        date.textContent = task.date
            ? `Deadline: ${task.date}`
            : "Tanpa deadline";

        const priority = document.createElement("span");
        priority.className = `priority ${task.priority}`;
        priority.textContent = task.priority;

        meta.append(category, date, priority);

        details.append(title, meta);
        info.append(checkbox, details);

        taskElement.append(info);

        allTaskContainer.appendChild(taskElement);
    });
}

// Ubah status tugas
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    localStorage.setItem("tasks", JSON.stringify(tasks));

    renderAllTasks();
}

// Pencarian tugas
searchInput.addEventListener("input", renderAllTasks);

// Filter tugas
filterButtons.forEach(button => {
    button.addEventListener("click", function() {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderAllTasks();
    });
});

// Jalankan aplikasi
renderAllTasks();

// DARK MODE

const themeToggle = document.getElementById("theme-toggle");

let savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
        themeToggle.textContent = "☀️";
    } else {
        localStorage.setItem("theme", "light");
        themeToggle.textContent = "🌙";
    }
});