async function loadStatistics() {
    if (!currentListId) {
        updateStatistics({
            total: 0,
            pending: 0,
            completed: 0,
            important: 0,
            timeSensitive: 0,
            healthy: 0,
            noTag: 0
        });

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
            throw new Error(data.message || "Unable to load statistics");
        }

        const items = data.todos || data.tasks || [];

        const total = items.length;
        const completed = items.filter(task => task.completed).length;
        const pending = total - completed;

        const important = items.filter(task => {
            return task.priority === "important" ||
                task.priority === "high" ||
                task.tags?.some(tag =>
                    tag.toLowerCase().replace("#", "") === "important"
                );
        }).length;

        const timeSensitive = items.filter(task => {
            return task.tags?.some(tag =>
                tag.toLowerCase().replace("#", "") === "time-sensitive"
            );
        }).length;

        const healthy = items.filter(task => {
            return task.tags?.some(tag =>
                tag.toLowerCase().replace("#", "") === "healthy"
            );
        }).length;

        const noTag = items.filter(task => {
            return !Array.isArray(task.tags) || task.tags.length === 0;
        }).length;

        updateStatistics({
            total,
            pending,
            completed,
            important,
            timeSensitive,
            healthy,
            noTag
        });
    } catch (error) {
        console.error(error);
    }
}

function updateStatistics(stats) {
    const elements = {
        totalTasks: stats.total,
        pendingTasks: stats.pending,
        completedTasks: stats.completed,
        importantCount: stats.important,
        timeSensitiveCount: stats.timeSensitive,
        healthyCount: stats.healthy,
        noTagCount: stats.noTag
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    });
}