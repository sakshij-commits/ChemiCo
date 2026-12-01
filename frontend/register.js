const API_BASE_URL = "http://127.0.0.1:8000";

const registerForm =
    document.getElementById("registerForm");

const registerMessage =
    document.getElementById("registerMessage");


registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const username =
        document.getElementById("username").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value;

    registerMessage.textContent = "Creating account...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/auth/register`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Registration failed"
            );
        }

        registerMessage.textContent =
            "Account created successfully. Redirecting to login...";

        setTimeout(() => {
            window.location.href =
                "/frontend/login.html";
        }, 1000);

    } catch (error) {

        console.error(error);

        registerMessage.textContent =
            error.message;
    }
});