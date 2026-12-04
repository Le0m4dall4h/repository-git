
const taskForm = document.getElementById("task-form");
const taskFile = document.getElementById("task-file");
const taskTitle = document.getElementById("task-title");
const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");

const taskListContainer = document.getElementById("task-list-container");
const searchInput = document.getElementById("search-task");

const submitButton = document.getElementById("submit-button");
const cancelButton = document.getElementById("cancel-edit");

const totalTasks = document.getElementById("total-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const completedTasks = document.getElementById("completed-tasks");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Menyiapkan komentar untuk setiap tugas
tasks = tasks.map((task) => ({
  ...task,
  comments: Array.isArray(task.comments) ? task.comments : [],
}));

let editingId = null;
let currentFilter = "Semua";

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Membaca file lampiran
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = function () {
      resolve(reader.result);
    };

    reader.onerror = function () {
      reject(new Error("Gagal membaca file"));
    };

    reader.readAsDataURL(file);
  });
}

// =================================
// RENDER TASKS
// =================================

function renderTasks() {
  taskListContainer.innerHTML = "";

  const keyword = searchInput.value.toLowerCase();

  const filteredTasks = tasks.filter((task) => {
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

  if (filteredTasks.length === 0) {
    taskListContainer.innerHTML = `
      <div class="empty-state">
        Belum ada tugas yang ditemukan.
      </div>
    `;

    updateStatistics();
    return;
  }

  filteredTasks.forEach((task) => {
    const taskElement = document.createElement("div");
    taskElement.className = "task-item";

    const info = document.createElement("div");
    info.className = "task-info";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const details = document.createElement("div");
    details.className = "task-details";

    const title = document.createElement("h3");
    title.textContent = task.title;

    if (task.completed) {
      title.classList.add("task-completed");
    }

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

    // Menampilkan lampiran
    if (task.attachment) {
      const attachmentName = document.createElement("span");
      attachmentName.textContent = `📎 ${task.attachment.name}`;
      meta.appendChild(attachmentName);

      // Tombol lihat
      if (
        task.attachment.type === "application/pdf" ||
        ["image/png", "image/jpeg", "image/gif", "image/webp"].includes(
          task.attachment.type
        )
      ) {
        const viewLink = document.createElement("a");
        viewLink.href = task.attachment.data;
        viewLink.target = "_blank";
        viewLink.rel = "noopener noreferrer";
        viewLink.textContent = "Lihat";

        meta.appendChild(viewLink);
      }

      // Tombol unduh
      const downloadLink = document.createElement("a");
      downloadLink.href = task.attachment.data;
      downloadLink.download = task.attachment.name;
      downloadLink.textContent = "Unduh";

      meta.appendChild(downloadLink);
    }

    details.append(title, meta);
    info.append(checkbox, details);

    // Tombol aksi
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "btn-edit";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "btn-delete";
    deleteButton.textContent = "Hapus";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    // AREA KOMENTAR
    const commentSection = document.createElement("div");
    commentSection.className = "comment-section";

    const commentTitle = document.createElement("h4");
    commentTitle.textContent = "Komentar";

    const commentInput = document.createElement("input");
    commentInput.type = "text";
    commentInput.placeholder = "Tulis komentar...";

    const commentButton = document.createElement("button");
    commentButton.textContent = "Kirim";
    commentButton.className = "btn-comment";

    const commentList = document.createElement("div");
    commentList.className = "comment-list";

    // Menampilkan komentar yang sudah tersimpan
    task.comments.forEach((comment) => {
      const commentItem = document.createElement("p");
      commentItem.textContent = comment;
      commentList.appendChild(commentItem);
    });

    // Menambahkan komentar baru
    commentButton.addEventListener("click", () => {
      const comment = commentInput.value.trim();

      if (!comment) {
        alert("Komentar tidak boleh kosong!");
        return;
      }

      const taskIndex = tasks.findIndex((item) => item.id === task.id);

      if (taskIndex === -1) return;

      tasks[taskIndex].comments.push(comment);

      saveTasks();
      renderTasks();
    });

    commentSection.append(
      commentTitle,
      commentInput,
      commentButton,
      commentList
    );

    details.appendChild(commentSection);

    actions.append(editButton, deleteButton);
    taskElement.append(info, actions);

    taskListContainer.appendChild(taskElement);
  });

  updateStatistics();
}

// =================================
// CREATE TASK
// =================================

taskForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const title = taskTitle.value.trim();

  if (!title) {
    alert("Nama tugas tidak boleh kosong!");
    return;
  }

  let attachment = null;

  try {
    const file = taskFile ? taskFile.files[0] : null;

    if (file) {
      const fileData = await readFile(file);

      attachment = {
        name: file.name,
        type: file.type,
        data: fileData,
      };
    }
  } catch (error) {
    alert("Gagal membaca file lampiran!");
    return;
  }

  if (editingId !== null) {
    // UPDATE TASK
    const taskIndex = tasks.findIndex((task) => task.id === editingId);

    if (taskIndex !== -1) {
      tasks[taskIndex] = {
        ...tasks[taskIndex],
        title: title,
        category: taskCategory.value,
        priority: taskPriority.value,
        date: taskDate.value,
        attachment: attachment || tasks[taskIndex].attachment || null,
      };
    }

    editingId = null;

    submitButton.textContent = "+ Tambah Tugas";
    cancelButton.classList.add("hidden");
  } else {
    // CREATE TASK
    const newTask = {
      id: Date.now(),
      title: title,
      category: taskCategory.value,
      priority: taskPriority.value,
      date: taskDate.value,
      completed: false,
      comments: [],
      attachment: attachment,
    };

    tasks.push(newTask);
  }

  saveTasks();
  renderTasks();

  taskForm.reset();
});

// =================================
// UPDATE TASK STATUS
// =================================

function toggleTask(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return {
        ...task,
        completed: !task.completed,
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

// =================================
// EDIT TASK
// =================================

function editTask(id) {
  const task = tasks.find((task) => task.id === id);

  if (!task) return;

  editingId = id;

  taskTitle.value = task.title;
  taskCategory.value = task.category;
  taskPriority.value = task.priority;
  taskDate.value = task.date;

  submitButton.textContent = "Simpan Perubahan";
  cancelButton.classList.remove("hidden");

  taskTitle.focus();

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

// =================================
// CANCEL EDIT
// =================================

cancelButton.addEventListener("click", function () {
  editingId = null;

  taskForm.reset();

  submitButton.textContent = "+ Tambah Tugas";
  cancelButton.classList.add("hidden");
});

// =================================
// DELETE TASK
// =================================

function deleteTask(id) {
  const confirmation = confirm(
    "Apakah kamu yakin ingin menghapus tugas ini?"
  );

  if (!confirmation) return;

  tasks = tasks.filter((task) => task.id !== id);

  saveTasks();
  renderTasks();
}

// =================================
// SEARCH TASK
// =================================

searchInput.addEventListener("input", renderTasks);

// =================================
// FILTER TASK
// =================================

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach((button) => {
  button.addEventListener("click", function () {
    filterButtons.forEach((btn) => {
      btn.classList.remove("active");
    });

    this.classList.add("active");

    currentFilter = this.dataset.filter;

    renderTasks();
  });
});

// =================================
// STATISTICS
// =================================

function updateStatistics() {
  const total = tasks.length;

  const completed = tasks.filter((task) => task.completed).length;

  const pending = total - completed;

  totalTasks.textContent = total;
  completedTasks.textContent = completed;
  pendingTasks.textContent = pending;
}

// =================================
// DARK MODE
// =================================

const themeToggle = document.getElementById("theme-toggle");

// Mengambil tema yang tersimpan
let savedTheme = localStorage.getItem("theme");

// Mengatur tema saat halaman dibuka
if (savedTheme === "dark") {
  document.body.classList.add("dark-mode");
  themeToggle.textContent = "☀️";
}

// Mengganti tema ketika tombol diklik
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

// =================================
// INITIALIZE APPLICATION
// =================================

renderTasks();
