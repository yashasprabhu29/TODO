let lists = [];
let currentListId = null;

async function loadLists() {
    try {
        const response = await fetch("/api/lists", {
            headers: {
                "x-user-id": getStoredUser()?.id || ""
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load lists");
        }

        lists = data.lists || [];

        renderLists();

        if (lists.length > 0) {
            const firstId = lists[0]._id || lists[0].id;

            if (!currentListId || !lists.some(list => {
                return (list._id || list.id) === currentListId;
            })) {
                currentListId = firstId;
            }

            renderLists();
            renderCurrentList();
        }
    } catch (error) {
        console.error(error);
    }
}

function renderLists() {
    const container = document.getElementById("listsContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    lists.forEach(list => {
        const id = list._id || list.id;
        const button = document.createElement("button");

        button.className = "list-item";

        if (id === currentListId) {
            button.classList.add("active");
        }

        const name = document.createElement("span");
        name.textContent = list.name || "Untitled List";

        const count = document.createElement("span");
        count.className = "list-count";
        count.textContent = list.taskCount ?? 0;

        button.appendChild(name);
        button.appendChild(count);

        button.addEventListener("click", async () => {
            currentListId = id;

            renderLists();
            renderCurrentList();

            if (typeof loadTasks === "function") {
                await loadTasks();
            }

            if (typeof loadStatistics === "function") {
                await loadStatistics();
            }

            if (typeof loadPublicAccess === "function") {
                await loadPublicAccess();
            }
        });

        container.appendChild(button);
    });
}

function renderCurrentList() {
    const list = lists.find(item => {
        return (item._id || item.id) === currentListId;
    });

    const currentListName = document.getElementById("currentListName");

    if (currentListName) {
        currentListName.textContent = list?.name || "My List";
    }
}

async function createList(name) {
    const response = await fetch("/api/lists", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-user-id": getStoredUser()?.id || ""
        },
        body: JSON.stringify({ name })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to create list");
    }

    await loadLists();
}

async function updateList(name) {
    if (!currentListId) {
        return;
    }

    const response = await fetch(`/api/lists/${currentListId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "x-user-id": getStoredUser()?.id || ""
        },
        body: JSON.stringify({ name })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to update list");
    }

    await loadLists();
}

async function deleteList() {
    if (!currentListId) {
        return;
    }

    const response = await fetch(`/api/lists/${currentListId}`, {
        method: "DELETE",
        headers: {
            "x-user-id": getStoredUser()?.id || ""
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to delete list");
    }

    currentListId = null;

    await loadLists();
}

function openListModal() {
    const modal = document.getElementById("listModal");
    const form = document.getElementById("listForm");
    const input = document.getElementById("listName");

    if (!modal) {
        return;
    }

    form?.reset();

    const list = lists.find(item => {
        return (item._id || item.id) === currentListId;
    });

    if (list) {
        input.value = list.name || "";
    }

    modal.hidden = false;
}

function closeListModal() {
    const modal = document.getElementById("listModal");

    if (modal) {
        modal.hidden = true;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const newListBtn = document.getElementById("newListBtn");
    const editListBtn = document.getElementById("editListBtn");
    const closeListModalBtn = document.getElementById("closeListModal");
    const cancelListBtn = document.getElementById("cancelListBtn");
    const listForm = document.getElementById("listForm");
    const listInput = document.getElementById("listName");

    newListBtn?.addEventListener("click", () => {
        const modal = document.getElementById("listModal");

        if (modal) {
            modal.hidden = false;
            listInput.value = "";
            listInput.focus();
        }
    });

    editListBtn?.addEventListener("click", () => {
        openListModal();
        listInput?.focus();
        listInput?.select();
    });

    closeListModalBtn?.addEventListener("click", closeListModal);
    cancelListBtn?.addEventListener("click", closeListModal);

    listForm?.addEventListener("submit", async event => {
        event.preventDefault();

        const name = listInput.value.trim();

        if (!name) {
            return;
        }

        try {
            const existingList = lists.find(item => {
                return (item._id || item.id) === currentListId;
            });

            if (existingList) {
                await updateList(name);
            } else {
                await createList(name);
            }

            closeListModal();
        } catch (error) {
            alert(error.message);
        }
    });

    document.getElementById("listModal")?.addEventListener("click", event => {
        if (event.target.id === "listModal") {
            closeListModal();
        }
    });
});