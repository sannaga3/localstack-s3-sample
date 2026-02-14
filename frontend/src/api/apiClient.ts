// APIクライアント設定
import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:3001/api",
});

export default apiClient;
