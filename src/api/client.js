import axios from "axios";
import { dataSource } from "./dataSource";

const wait = (payload, shouldReject = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => {
      if (shouldReject) {
        reject(payload);
        return;
      }
      resolve(payload);
    }, 250)
  );

const adapter = async (config) => {
  try {
    const route = `${config.method?.toLowerCase() ?? "get"} ${config.url}`;
    const data =
      typeof config.data === "string" && config.data.length ? JSON.parse(config.data) : config.data ?? {};

    let response;
    switch (route) {
      case "post /auth/login":
        response = await dataSource.login(data);
        break;
      case "post /auth/register":
        response = await dataSource.register(data);
        break;
      case "get /projects":
        response = await dataSource.getProjects();
        break;
      case "post /projects":
        response = await dataSource.createProject(data);
        break;
      case "get /tasks":
        response = await dataSource.getTasks();
        break;
      case "post /tasks":
        response = await dataSource.createTask(data);
        break;
      case "get /users":
        response = await dataSource.getUsers();
        break;
      case "post /users":
        response = await dataSource.createUser(data);
        break;
      case "get /notifications":
        response = await dataSource.getNotifications();
        break;
      default: {
        if (route.startsWith("put /projects/")) {
          response = await dataSource.updateProject(config.url.split("/").at(-1), data);
          break;
        }
        if (route.startsWith("delete /projects/")) {
          response = await dataSource.deleteProject(config.url.split("/").at(-1));
          break;
        }
        if (route.startsWith("put /tasks/") && !route.endsWith("/comment")) {
          response = await dataSource.updateTask(config.url.split("/").at(-1), data);
          break;
        }
        if (route.startsWith("delete /tasks/")) {
          response = await dataSource.deleteTask(config.url.split("/").at(-1));
          break;
        }
        if (route.startsWith("post /tasks/") && route.endsWith("/comment")) {
          response = await dataSource.addTaskComment(config.url.split("/")[2], data);
          break;
        }
        if (route.startsWith("put /users/")) {
          response = await dataSource.updateUser(config.url.split("/").at(-1), data);
          break;
        }
        if (route.startsWith("put /notifications/all-read/")) {
          response = await dataSource.markAllNotificationsRead(config.url.split("/").at(-1));
          break;
        }
        if (route.startsWith("put /notifications/")) {
          response = await dataSource.updateNotification(config.url.split("/").at(-1), data);
          break;
        }
        throw new Error(`Unhandled route: ${route}`);
      }
    }

    const payload = await wait({
      data: response,
      status: 200,
      statusText: "OK",
      headers: {},
      config
    });

    return payload;
  } catch (error) {
    return wait(
      {
        config,
        response: {
          status: 400,
          data: {
            message: error.message || "Request failed"
          }
        }
      },
      true
    );
  }
};

export const api = axios.create({
  baseURL: "/",
  adapter
});

api.interceptors.request.use((config) => {
  const localToken = localStorage.getItem("workflow-pro-token");
  const token = sessionStorage.getItem("workflow-pro-token") || (localToken ? JSON.parse(localToken) : null);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(new Error(error.response?.data?.message ?? "Request failed"))
);
