import axios from "axios";

// Let Axios set Content-Type automatically. For FormData this is essential:
// the browser adds the multipart boundary required by Multer.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true
});

export default api;
