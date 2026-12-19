import axios from "axios";

// Every request goes to our Express backend
const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Before each request, attach the saved token (if the user is logged in)
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("user");
  if (stored) {
    try {
      const { token } = JSON.parse(stored);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      localStorage.removeItem("user");
    }
  }
  return config;
});

// Turns any error into a message we can show to the user
export const getErrorMessage = (error) =>
  error.response?.data?.message || "Something went wrong. Please try again.";

export default api;