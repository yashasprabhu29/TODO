const API_BASE = "/api";

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");


// ===============================
// LOGIN
// ===============================

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const errorElement = document.getElementById("login-error");

        try {

            const response = await fetch(`${API_BASE}/auth/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            console.log("LOGIN RESPONSE:", data);

            if (!response.ok) {

                if (errorElement) {
                    errorElement.textContent =
                        data.message || "Login failed";

                    errorElement.hidden = false;
                }

                return;
            }


            // Save logged-in user
            if (data.user) {

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                console.log("User saved:", data.user);
            }


            // We are NOT using JWT tokens.
            localStorage.removeItem("token");


            // Go to main application
            window.location.href = "/";

        } catch (error) {

            console.error("LOGIN ERROR:", error);

            if (errorElement) {

                errorElement.textContent =
                    "Unable to connect to the server.";

                errorElement.hidden = false;
            }
        }
    });
}



// ===============================
// SIGNUP
// ===============================

if (signupForm) {

    signupForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name =
            document.getElementById("name").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirm-password").value;

        const errorElement =
            document.getElementById("signup-error");


        // Check passwords
        if (password !== confirmPassword) {

            if (errorElement) {

                errorElement.textContent =
                    "Passwords do not match.";

                errorElement.hidden = false;
            }

            return;
        }


        try {

            const response = await fetch(
                `${API_BASE}/auth/signup`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );


            const data = await response.json();

            console.log("SIGNUP RESPONSE:", data);


            if (!response.ok) {

                if (errorElement) {

                    errorElement.textContent =
                        data.message || "Signup failed";

                    errorElement.hidden = false;
                }

                return;
            }


            // Save the newly-created user
            if (data.user) {

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                console.log(
                    "New user saved:",
                    data.user
                );
            }


            localStorage.removeItem("token");


            // Go to application
            window.location.href = "/";

        } catch (error) {

            console.error("SIGNUP ERROR:", error);

            if (errorElement) {

                errorElement.textContent =
                    "Unable to connect to the server.";

                errorElement.hidden = false;
            }
        }
    });
}



// ===============================
// LOGOUT
// ===============================

const logoutLink =
    document.getElementById("logout-link");

if (logoutLink) {

    logoutLink.addEventListener("click", (event) => {

        event.preventDefault();

        localStorage.removeItem("user");
        localStorage.removeItem("token");

        window.location.href = "/login";
    });
}