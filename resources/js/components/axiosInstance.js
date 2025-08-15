import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8000", // Ensure this matches php artisan serve URL
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

export default api;
