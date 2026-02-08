// src/api/axiosInstance.ts
import axios from "axios";
import { API_CONFIG } from "../config/api";

// 你的 DeepSeek API Key - 直接写在这里
const MY_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || ""; // ⚠️ 注意：这里会被公开

const axiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${MY_API_KEY}`, // 直接在这里设置
  },
});

// 请求拦截器 - 不需要再动态获取 API Key 了
axiosInstance.interceptors.request.use(
  (config) => {
    console.log("发送请求到:", config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 响应拦截器 - 保持错误处理
// 优化响应拦截器
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMessage = "请求失败";
    if (error.response) {
      const { status, data } = error.response;
      switch (status) {
        case 401:
          errorMessage = "API Key 无效/过期，请检查配置";
          break;
        case 403:
          errorMessage = "API Key 权限不足";
          break;
        case 429:
          errorMessage = "请求频率超限，请稍后再试";
          break;
        case 500:
          errorMessage = "DeepSeek 服务器错误";
          break;
        default:
          errorMessage = `请求错误 [${status}]: ${data?.error?.message || "未知错误"}`;
      }
    } else if (error.request) {
      errorMessage = "网络错误，无法连接到 DeepSeek 服务器";
    } else {
      errorMessage = `请求配置错误: ${error.message}`;
    }
    return Promise.reject(new Error(errorMessage));
  },
);

export default axiosInstance;
