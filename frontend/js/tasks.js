let tasks = [];

async function loadTasks() {
    if (!currentListId) {
        tasks = [];
        renderTasks([]);
        return;
    }

    try {
        const response = await fetch(`/api/todos/${currentListId}`, {
            headers: {
                "x-user-id": getStoredUser()?.id || ""
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load tasks");
        }

        tasks = data.todos || data.tasks || [];

        renderTasks(tasks);
    } catch (error) {
        console.error(error);
        tasks = [];
        renderTasks([]);
    }
}

function renderTasks(items) {
    const taskList = document.getElementById("taskList");
    const emptyState = document.getElementById("emptyState");

    if (!taskList) {
        return;
    }

    taskList.innerHTML = "";

    if (!items.length) {
        if (emptyState) {
            emptyState.hidden = false;
        }

        return;
    }

    if (emptyState) {
        emptyState.hidden = true;
    }

    items.forEach(task => {
        const id = task._id || task.id;
        const taskElement = document.createElement("article");

        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("completed");
        }

        const main = document.createElement("div");
        main.className = "task-main";

        const checkLabel = document.createElement("label");
        checkLabel.className = "task-check";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.completed);

        const checkVisual = document.createElement("span");

        checkLabel.appendChild(checkbox);
        checkLabel.appendChild(checkVisual);

        const content = document.createElement("div");
        content.className = "task-content";

        const title = document.createElement("h3");
        title.textContent = task.title || "Untitled Task";

        content.appendChild(title);

        if (task.description) {
            const description = document.createElement("p");
            description.textContent = task.description;
            content.appendChild(description);
        }

        const tagsContainer = document.createElement("div");
        tagsContainer.className = "task-tags";

        if (Array.isArray(task.tags)) {
            task.tags.forEach(tag => {
                const tagElement = document.createElement("span");
                tagElement.textContent = tag.startsWith("#")
                    ? tag
                    : `#${tag}`;

                tagsContainer.appendChild(tagElement);
            });
        }

        if (tagsContainer.children.length > 0) {
            content.appendChild(tagsContainer);
        }

        main.appendChild(checkLabel);
        main.appendChild(content);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const deleteButton = document.createElement("button");
        deleteButton.className = "task-delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete task";

        actions.appendChild(deleteButton);

        taskElement.appendChild(main);
        taskElement.appendChild(actions);

        checkbox.addEventListener("change", async () => {
            try {
                await toggleTask(id, checkbox.checked);
            } catch (error) {
                checkbox.checked = !checkbox.checked;
                alert(error.message);
            }
        });

        deleteButton.addEventListener("click", async () => {
            const confirmed = confirm("Delete this task?");

            if (!confirmed) {
                return;
            }

            try {
                await deleteTask(id);
            } catch (error) {
                alert(error.message);
            }
        });

        taskList.appendChild(taskElement);
    });
}

async function createTask(taskData) {
    const response = await fetch(`/api/todos/${currentListId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-user-id": getStoredUser()?.id || ""
        },
        body: JSON.stringify(taskData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to create task");
    }

    await loadTasks();

    if (typeof loadStatistics === "function") {
        await loadStatistics();
    }

    if (typeof loadLists === "function") {
        await loadLists();
    }
}

async function toggleTask(id, completed) {
    const response = await fetch(`/api/todos/${currentListId}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "x-user-id": getStoredUser()?.id || ""
        },
        body: JSON.stringify({ completed })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to update task");
    }

    await loadTasks();

    if (typeof loadStatistics === "function") {
        await loadStatistics();
    }
}

async function deleteTask(id) {
    const response = await fetch(`/api/todos/${currentListId}/${id}`, {
        method: "DELETE",
        headers: {
            "x-user-id": getStoredUser()?.id || ""
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to delete task");
    }

    await loadTasks();

    if (typeof loadStatistics === "function") {
        await loadStatistics();
    }

    if (typeof loadLists === "function") {
        await loadLists();
    }
}

function openTaskModal() {
    const modal = document.getElementById("taskModal");
    const form = document.getElementById("taskForm");
    const title = document.getElementById("taskTitle");

    if (!modal) {
        return;
    }

    form?.reset();

    modal.hidden = false;

    setTimeout(() => {
        title?.focus();
    }, 50);
}

function closeTaskModal() {
    const modal = document.getElementById("taskModal");

    if (modal) {
        modal.hidden = true;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const newTaskBtn = document.getElementById("newTaskBtn");
    const closeTaskModalBtn = document.getElementById("closeTaskModal");
    const cancelTaskBtn = document.getElementById("cancelTaskBtn");
    const taskForm = document.getElementById("taskForm");
    const taskModal = document.getElementById("taskModal");

    newTaskBtn?.addEventListener("click", openTaskModal);
    closeTaskModalBtn?.addEventListener("click", closeTaskModal);
    cancelTaskBtn?.addEventListener("click", closeTaskModal);

    taskModal?.addEventListener("click", event => {
        if (event.target === taskModal) {
            closeTaskModal();
        }
    });

    taskForm?.addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentListId) {
            alert("Please select a list first.");
            return;
        }

        const title = document.getElementById("taskTitle")?.value.trim();
        const description = document.getElementById("taskDescription")?.value.trim();
        const tagsInput = document.getElementById("taskTags")?.value.trim();
        const priority = document.getElementById("taskPriority")?.value || "normal";

        if (!title) {
            return;
        }

        const tags = tagsInput
            ? tagsInput
                .split(",")
                .map(tag => tag.trim())
                .filter(Boolean)
            : [];

        try {
            await createTask({
                title,
                description,
                tags,
                priority
            });

            closeTaskModal();
            taskForm.reset();
        } catch (error) {
            alert(error.message);
        }
    });
});