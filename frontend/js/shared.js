async function loadPublicAccess() {
    if (!currentListId) {
        return;
    }

    try {
        const response = await fetch(`/api/share/${currentListId}/status`, {
            headers: {
                "x-user-id": getStoredUser()?.id || ""
            }
        });

        const data = await response.json();

        if (!response.ok) {
            return;
        }

        const publicLink = document.getElementById("publicLink");

        if (!publicLink) {
            return;
        }

        if (data.shareUrl) {
            const url = new URL(data.shareUrl, window.location.origin).href;

            publicLink.textContent = url;
            publicLink.dataset.link = url;
        } else {
            publicLink.textContent = "Public access disabled";
            publicLink.dataset.link = "";
        }
    } catch (error) {
        console.error(error);
    }
}

async function createPublicLink() {
    if (!currentListId) {
        return;
    }

    try {
        const response = await fetch(`/api/share/${currentListId}`, {
            method: "POST",
            headers: {
                "x-user-id": getStoredUser()?.id || ""
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to create public link");
        }

        await loadPublicAccess();

        return data;
    } catch (error) {
        alert(error.message);
    }
}

async function copyPublicLink() {
    const publicLink = document.getElementById("publicLink");

    if (!publicLink) {
        return;
    }

    let link = publicLink.dataset.link;

    if (!link) {
        const data = await createPublicLink();

        if (!data?.shareUrl) {
            return;
        }

        link = new URL(data.shareUrl, window.location.origin).href;
    }

    try {
        await navigator.clipboard.writeText(link);

        const button = document.getElementById("copyPublicLinkBtn");

        if (button) {
            const originalText = button.textContent;

            button.textContent = "Copied ✓";

            setTimeout(() => {
                button.textContent = originalText;
            }, 1600);
        }
    } catch {
        alert("Unable to copy public link.");
    }
}

async function provideAccess() {
    if (!currentListId) {
        return;
    }

    const email = prompt("Enter the email address:");

    if (!email) {
        return;
    }

    alert(`Access request prepared for ${email}`);
}

document.addEventListener("DOMContentLoaded", () => {
    const copyButton = document.getElementById("copyPublicLinkBtn");
    const accessButton = document.getElementById("provideAccessBtn");

    copyButton?.addEventListener("click", copyPublicLink);
    accessButton?.addEventListener("click", provideAccess);
});