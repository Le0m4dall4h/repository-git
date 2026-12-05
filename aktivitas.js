
// AMBIL ELEMEN HTML

const activityList = document.getElementById("activity-list");
const clearActivityButton = document.getElementById("clear-activity");


// MENAMPILKAN RIWAYAT AKTIVITAS

function renderActivities() {

    const activities = JSON.parse(
        localStorage.getItem("activityLog")
    ) || [];

    activityList.innerHTML = "";

    if (activities.length === 0) {

        activityList.innerHTML = `
            <div class="empty-state">
                Belum ada aktivitas.
            </div>
        `;

        return;
    }

    activities.forEach(function (activity) {

        const item = document.createElement("div");
        item.className = "task-item";

        const info = document.createElement("div");
        info.className = "task-info";

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.textContent = activity.action;

        const description = document.createElement("p");
        description.textContent = activity.taskTitle;

        const date = document.createElement("small");
        date.textContent = activity.date;

        details.append(title, description, date);

        info.appendChild(details);
        item.appendChild(info);

        activityList.appendChild(item);

    });

}


// MENGHAPUS RIWAYAT AKTIVITAS

clearActivityButton.addEventListener("click", function () {

    const confirmation = confirm(
        "Apakah kamu yakin ingin menghapus semua riwayat aktivitas?"
    );

    if (!confirmation) {
        return;
    }

    localStorage.removeItem("activityLog");

    renderActivities();

});


// DARK MODE

const themeToggle = document.getElementById("theme-toggle");

let savedTheme = localStorage.getItem("theme");

// MENGATUR TEMA SAAT HALAMAN DIBUKA

if (savedTheme === "dark") {

    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️";

} else {

    themeToggle.textContent = "🌙";

}


// MENGGANTI TEMA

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


// INITIALIZE

renderActivities();
