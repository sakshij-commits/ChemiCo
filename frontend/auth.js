function getToken() {
    return localStorage.getItem("access_token");
}


function requireAuth() {

    const token = getToken();

    if (!token) {
        window.location.href = "/frontend/login.html";
    }
}


function logout() {

    localStorage.removeItem("access_token");

    window.location.href = "/frontend/login.html";
}


function authHeaders() {

    const token = getToken();

    return {
        "Authorization": `Bearer ${token}`
    };
}