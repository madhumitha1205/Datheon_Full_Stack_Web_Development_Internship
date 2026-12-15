/* ==================================
   TASKFLOW - PRODUCTIVITY TRACKER
================================== */

// GET HTML ELEMENTS

const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskCategory = document.getElementById("taskCategory");
const taskDueDate = document.getElementById("taskDueDate");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const themeToggle = document.getElementById("themeToggle");
const toast = document.getElementById("toast");

// APPLICATION DATA

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];

let currentFilter = "all";
let editingTaskId = null;

// SAVE TASKS TO LOCAL STORAGE

function saveTasks() {
    localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

// SHOW NOTIFICATION

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// DATE DISPLAY

function displayDate() {
    const dateElement = document.getElementById("todayDate");

    dateElement.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}

// MODAL FUNCTIONS

function openModal() {
    taskModal.classList.add("show");
}

function closeModal() {
    taskModal.classList.remove("show");
    taskForm.reset();
    editingTaskId = null;

    document.getElementById("modalTitle").textContent = "Add New Task";
    document.getElementById("saveTaskBtn").textContent = "Save Task";
}

openModalBtn.addEventListener("click", () => {
    closeModal();
    openModal();
});

closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

taskModal.addEventListener("click", (event) => {
    if (event.target === taskModal) {
        closeModal();
    }
});

// ADD OR UPDATE TASK

taskForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const category = taskCategory.value;
    const dueDate = taskDueDate.value;

    if (!title || !dueDate) {
        showToast("Please fill all required fields!");
        return;
    }

    if (editingTaskId !== null) {

        tasks = tasks.map(task => {

            if (task.id === editingTaskId) {
                return {
                    ...task,
                    title,
                    description,
                    category,
                    dueDate
                };
            }

            return task;

        });

        showToast("Task updated successfully!");

    } else {

        const newTask = {
            id: Date.now(),
            title: title,
            description: description,
            category: category,
            dueDate: dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);

        showToast("New task added successfully!");

    }

    saveTasks();
    renderTasks();
    closeModal();

});

// EDIT TASK

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    editingTaskId = id;

    taskTitle.value = task.title;
    taskDescription.value = task.description;
    taskCategory.value = task.category;
    taskDueDate.value = task.dueDate;

    document.getElementById("modalTitle").textContent = "Edit Task";

    document.getElementById("saveTaskBtn").textContent = "Update Task";

    openModal();
}

// DELETE TASK

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();

    showToast("Task deleted successfully!");

}

// COMPLETE / UNCOMPLETE TASK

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

    saveTasks();
    renderTasks();

    showToast("Task status updated!");

}

// SAFE HTML TEXT

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}

// FORMAT DUE DATE

function formatDate(date) {

    if (!date) return "No date";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}

// FILTER TASKS

function getFilteredTasks() {

    let filteredTasks = [...tasks];

    // STATUS FILTER

    if (currentFilter === "active") {
        filteredTasks = filteredTasks.filter(
            task => !task.completed
        );
    }

    if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(
            task => task.completed
        );
    }

    // CATEGORY FILTER

    const selectedCategory = categoryFilter.value;

    if (selectedCategory !== "All") {

        filteredTasks = filteredTasks.filter(
            task => task.category === selectedCategory
        );

    }

    // SEARCH FILTER

    const searchText = searchInput.value.toLowerCase().trim();

    if (searchText) {

        filteredTasks = filteredTasks.filter(task =>

            task.title.toLowerCase().includes(searchText) ||

            task.description.toLowerCase().includes(searchText)

        );

    }

    return filteredTasks;

}

// DISPLAY TASKS

function renderTasks() {

    const filteredTasks = getFilteredTasks();

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <h3>No tasks found!</h3>
                <p>Add a new task or change your filters.</p>
            </div>
        `;

    } else {

        filteredTasks.forEach(task => {

            const taskElement = document.createElement("div");

            taskElement.className = "task-item";

            if (task.completed) {
                taskElement.classList.add("completed");
            }

            taskElement.innerHTML = `

                <input
                    type="checkbox"
                    class="task-check"
                    ${task.completed ? "checked" : ""}
                    aria-label="Mark task completed"
                    data-action="toggle"
                    data-id="${task.id}"
                >

                <div class="task-info">

                    <h3>${escapeHTML(task.title)}</h3>

                    <p>${escapeHTML(task.description || "No description")}</p>

                    <div class="task-meta">

                        <span class="task-category">
                            ${escapeHTML(task.category)}
                        </span>

                        <span class="task-date">
                            📅 ${formatDate(task.dueDate)}
                        </span>

                    </div>

                </div>

                <div class="task-actions">

                    <button
                        type="button"
                        data-action="edit"
                        data-id="${task.id}"
                        title="Edit task"
                    >
                        ✏️
                    </button>

                    <button
                        type="button"
                        data-action="delete"
                        data-id="${task.id}"
                        title="Delete task"
                    >
                        🗑️
                    </button>

                </div>

            `;

            taskList.appendChild(taskElement);

        });

    }

    updateStatistics();

}

// TASK ACTIONS

taskList.addEventListener("click", (event) => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "edit") {
        editTask(id);
    }

    if (action === "delete") {
        deleteTask(id);
    }

});

taskList.addEventListener("change", (event) => {

    const checkbox = event.target.closest(
        'input[data-action="toggle"]'
    );

    if (!checkbox) return;

    toggleTask(Number(checkbox.dataset.id));

});

// UPDATE DASHBOARD STATISTICS

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const active = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("activeTasks").textContent = active;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("progressValue").textContent =
        progress + "%";

}

// FILTER BUTTONS

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        document.querySelectorAll(".nav-item").forEach(btn => {
            btn.classList.remove("active");
        });

        renderTasks();

    });

});

// SIDEBAR NAVIGATION

document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".nav-item").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        document.querySelectorAll(".filter-btn").forEach(btn => {

            btn.classList.toggle(
                "active",
                btn.dataset.filter === currentFilter
            );

        });

        categoryFilter.value = "All";

        renderTasks();

    });

});

// CATEGORY NAVIGATION

document.querySelectorAll(".category-item").forEach(button => {

    button.addEventListener("click", () => {

        categoryFilter.value = button.dataset.category;

        currentFilter = "all";

        document.querySelectorAll(".nav-item").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.toggle(
                "active",
                btn.dataset.filter === "all"
            );
        });

        renderTasks();

    });

});

// SEARCH TASKS

searchInput.addEventListener("input", renderTasks);

// CATEGORY FILTER

categoryFilter.addEventListener("change", renderTasks);

// DARK / LIGHT MODE

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-theme");

    const isDark = document.body.classList.contains("dark-theme");

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem("taskflow_theme", isDark ? "dark" : "light");

});

// LOAD SAVED THEME

function loadTheme() {

    const savedTheme = localStorage.getItem("taskflow_theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-theme");

        themeToggle.textContent = "☀️";

    }

}

// INITIALIZE APPLICATION

function initializeApp() {

    displayDate();

    loadTheme();

    renderTasks();

}

initializeApp();