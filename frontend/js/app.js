// ==========================================
// USER STORAGE
// ==========================================

function getStoredUser() {
    try {
        const user = localStorage.getItem("user");

        if (!user) {
            return null;
        }

        return JSON.parse(user);
    } catch (error) {
        console.error("Invalid stored user:", error);
        localStorage.removeItem("user");
        return null;
    }
}


// ==========================================
// APPLICATION STARTUP
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    const user = getStoredUser();

    // User is not logged in
    if (!user || !user.id) {
        window.location.href = "/login";
        return;
    }

    console.log("Logged in user:", user);


    // Load user information
    if (typeof loadUser === "function") {
        await loadUser();
    }


    // Load lists
    if (typeof loadLists === "function") {
        await loadLists();
    }


    // Load tasks
    if (typeof loadTasks === "function") {
        await loadTasks();
    }


    // Load statistics
    if (typeof loadStatistics === "function") {
        await loadStatistics();
    }


    // Load sharing information
    if (typeof loadPublicAccess === "function") {
        await loadPublicAccess();
    }
});