
// ===================================
// TASKFLOW: PRODUCTIVITY APPLICATION
// ===================================

// 1. Select HTML Elements

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const submitBtn = document.getElementById("submitBtn");
const searchInput = document.getElementById("searchInput");

const filterButtons = document.querySelectorAll(".filter-btn");

// 2. Application State

let tasks = JSON.parse(localStorage.getItem("taskFlowTasks")) || [];

let currentFilter = "All";
let editTaskId = null;

// 3. Set Today's Date

const today = new Date();

document.getElementById("todayDate").textContent =
    today.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

taskDate.min = todayString;

// 4. Save Tasks in LocalStorage

function saveToLocalStorage() {

    localStorage.setItem(
        "taskFlowTasks",
        JSON.stringify(tasks)
    );

}

// 5. Load and Display Tasks

function loadFromLocalStorage() {

    const savedTasks = localStorage.getItem("taskFlowTasks");

    tasks = savedTasks ? JSON.parse(savedTasks) : [];

    renderTasks();

}

// 6. Add or Update Task

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const category = taskCategory.value;
    const dueDate = taskDate.value;

    if (!title || !dueDate) {
        alert("Please enter task name and due date.");
        return;
    }

    if (editTaskId !== null) {

        // Update Existing Task

        tasks = tasks.map(function(task) {

            if (task.id === editTaskId) {

                return {
                    ...task,
                    title: title,
                    category: category,
                    dueDate: dueDate
                };

            }

            return task;

        });

        editTaskId = null;
        submitBtn.innerHTML = "<span>+</span> Add Task";

    } else {

        // Create New Task

        const newTask = {
            id: Date.now(),
            title: title,
            category: category,
            dueDate: dueDate,
            completed: false
        };

        tasks.unshift(newTask);

    }

    saveToLocalStorage();

    taskForm.reset();

    taskDate.min = todayString;

    renderTasks();

});

// 7. Display Tasks

function renderTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    let filteredTasks = tasks.filter(function(task) {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "All" ||
            (currentFilter === "Active" && !task.completed) ||
            (currentFilter === "Completed" && task.completed);

        return matchesSearch && matchesFilter;

    });

    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <h3>No tasks found</h3>
                <p>Add a new task or change your search and filters.</p>
            </div>
        `;

    }

    filteredTasks.forEach(function(task) {

        const card = document.createElement("div");

        card.className = "task-card";

        const dueDate = new Date(task.dueDate + "T00:00:00");

        const formattedDate = dueDate.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        const isOverdue =
            !task.completed && task.dueDate < todayString;

        card.innerHTML = `

            <div class="task-left">

                <input
                    type="checkbox"
                    class="task-check"
                    data-action="toggle"
                    data-id="${task.id}"
                    ${task.completed ? "checked" : ""}
                    aria-label="Mark task as completed"
                >

                <div class="task-info">

                    <h3 class="${task.completed ? "completed-title" : ""}">
                        ${escapeHTML(task.title)}
                    </h3>

                    <div class="task-meta">

                        <span class="category ${task.category}">
                            ${task.category}
                        </span>

                        <span class="${isOverdue ? "overdue" : ""}">
                            📅 ${formattedDate}
                            ${isOverdue ? " (Overdue)" : ""}
                        </span>

                        <span>
                            ${task.completed ? "✓ Completed" : "◷ Active"}
                        </span>

                    </div>

                </div>

            </div>

            <div class="task-actions">

                <button
                    class="action-btn"
                    data-action="edit"
                    data-id="${task.id}"
                    title="Edit Task"
                    aria-label="Edit task"
                >✎</button>

                <button
                    class="action-btn delete-btn"
                    data-action="delete"
                    data-id="${task.id}"
                    title="Delete Task"
                    aria-label="Delete task"
                >✕</button>

            </div>

        `;

        taskList.appendChild(card);

    });

    updateStatistics();

}

// 8. Escape User Text for Safe Display

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, function(character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}

// 9. Task Actions: Complete, Edit, Delete

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = Number(button.dataset.id);

    const task = tasks.find(function(item) {
        return item.id === id;
    });

    if (!task) return;

    // Edit Task

    if (action === "edit") {

        taskTitle.value = task.title;
        taskCategory.value = task.category;
        taskDate.value = task.dueDate;

        editTaskId = id;

        submitBtn.innerHTML = "✓ Update Task";

        taskTitle.focus();

        return;

    }

    // Delete Task

    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        tasks = tasks.filter(function(item) {
            return item.id !== id;
        });

        if (editTaskId === id) {
            resetEditMode();
        }

        saveToLocalStorage();
        renderTasks();

    }

});

// 10. Mark Task as Completed

taskList.addEventListener("change", function(event) {

    if (!event.target.matches('[data-action="toggle"]')) {
        return;
    }

    const id = Number(event.target.dataset.id);

    tasks = tasks.map(function(task) {

        if (task.id === id) {

            return {
                ...task,
                completed: event.target.checked
            };

        }

        return task;

    });

    saveToLocalStorage();
    renderTasks();

});

// 11. Reset Edit Mode

function resetEditMode() {

    editTaskId = null;

    taskForm.reset();

    submitBtn.innerHTML = "<span>+</span> Add Task";

}

// 12. Filter Tasks

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();

    });

});

// 13. Search Tasks

searchInput.addEventListener("input", function() {

    renderTasks();

});

// 14. Update Dashboard Statistics

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const active = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("activeTasks").textContent = active;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("progressText").textContent = progress + "%";

    document.getElementById("progressLabel").textContent =
        progress + "% completed";

    document.getElementById("progressFill").style.width =
        progress + "%";

}

// 15. Start Application

loadFromLocalStorage();
