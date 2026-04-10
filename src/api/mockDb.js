import { seedState } from "../data/seed";
import { storage } from "../utils/storage";

const DB_KEY = "workflow-pro-db";

const clone = (value) => JSON.parse(JSON.stringify(value));

const getDb = () => {
  const existing = storage.get(DB_KEY, null);
  if (existing) return existing;
  storage.set(DB_KEY, seedState);
  return clone(seedState);
};

const saveDb = (db) => {
  storage.set(DB_KEY, db);
  return clone(db);
};

const sanitizeUser = (user) => {
  const { password, ...safeUser } = user;
  return safeUser;
};

const makeToken = (user) =>
  btoa(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      email: user.email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000
    })
  );

const appendTaskActivity = (task, message) => ({
  ...task,
  updatedAt: new Date().toISOString(),
  activity: [
    {
      id: `a-${Date.now()}`,
      message,
      createdAt: new Date().toISOString()
    },
    ...(task.activity ?? [])
  ]
});

export const mockDb = {
  reset() {
    storage.set(DB_KEY, seedState);
    return clone(seedState);
  },
  login({ email, password }) {
    const db = getDb();
    const user = db.users.find(
      (entry) => entry.email.toLowerCase() === email.toLowerCase() && entry.password === password && entry.active
    );
    if (!user) {
      throw new Error("Invalid credentials. Try admin@workflowpro.com / admin123.");
    }
    return {
      token: makeToken(user),
      user: sanitizeUser(user)
    };
  },
  register(payload) {
    const db = getDb();
    if (db.users.some((entry) => entry.email.toLowerCase() === payload.email.toLowerCase())) {
      throw new Error("An account already exists with that email.");
    }
    const user = {
      id: `u-${Date.now()}`,
      role: payload.role ?? "Employee",
      active: true,
      title: payload.title ?? "Team Member",
      avatar: "",
      assignedProjectIds: [],
      notificationPrefs: {
        assignments: true,
        overdue: true,
        comments: true
      },
      ...payload
    };
    db.users.unshift(user);
    saveDb(db);
    return {
      token: makeToken(user),
      user: sanitizeUser(user)
    };
  },
  getBootstrap() {
    const db = getDb();
    return {
      projects: db.projects,
      tasks: db.tasks,
      users: db.users.map(sanitizeUser),
      notifications: db.notifications
    };
  },
  getProjects() {
    return getDb().projects;
  },
  createProject(payload) {
    const db = getDb();
    const project = {
      id: `p-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...payload
    };
    db.projects.unshift(project);
    saveDb(db);
    return project;
  },
  updateProject(id, changes) {
    const db = getDb();
    db.projects = db.projects.map((project) =>
      project.id === id ? { ...project, ...changes, updatedAt: new Date().toISOString() } : project
    );
    saveDb(db);
    return db.projects.find((project) => project.id === id);
  },
  deleteProject(id) {
    const db = getDb();
    db.projects = db.projects.filter((project) => project.id !== id);
    db.tasks = db.tasks.filter((task) => task.projectId !== id);
    saveDb(db);
    return { id };
  },
  getTasks() {
    return getDb().tasks;
  },
  createTask(payload) {
    const db = getDb();
    const task = {
      id: `t-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: [],
      activity: [],
      ...payload
    };
    const assignee = db.users.find((user) => user.id === task.assigneeId);
    db.tasks.unshift(appendTaskActivity(task, `Task created and assigned to ${assignee?.name ?? "team member"}`));
    if (assignee) {
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        userId: assignee.id,
        type: "assignment",
        message: `You were assigned to ${task.title}.`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }
    saveDb(db);
    return db.tasks[0];
  },
  updateTask(id, changes) {
    const db = getDb();
    db.tasks = db.tasks.map((task) => {
      if (task.id !== id) return task;
      let nextTask = { ...task, ...changes, updatedAt: new Date().toISOString() };
      if (changes.status && changes.status !== task.status) {
        nextTask = appendTaskActivity(nextTask, `Moved to ${changes.status}`);
      }
      return nextTask;
    });
    saveDb(db);
    return db.tasks.find((task) => task.id === id);
  },
  deleteTask(id) {
    const db = getDb();
    db.tasks = db.tasks.filter((task) => task.id !== id);
    saveDb(db);
    return { id };
  },
  addTaskComment(id, payload) {
    const db = getDb();
    db.tasks = db.tasks.map((task) => {
      if (task.id !== id) return task;
      const comment = {
        id: `c-${Date.now()}`,
        createdAt: new Date().toISOString(),
        ...payload
      };
      return appendTaskActivity(
        {
          ...task,
          comments: [comment, ...(task.comments ?? [])]
        },
        `${payload.userName} added a comment`
      );
    });
    saveDb(db);
    return db.tasks.find((task) => task.id === id);
  },
  getUsers() {
    return getDb().users.map(sanitizeUser);
  },
  createUser(payload) {
    const db = getDb();
    const user = {
      id: `u-${Date.now()}`,
      password: payload.password ?? "welcome123",
      active: true,
      avatar: "",
      assignedProjectIds: [],
      notificationPrefs: {
        assignments: true,
        overdue: true,
        comments: true
      },
      ...payload
    };
    db.users.unshift(user);
    saveDb(db);
    return sanitizeUser(user);
  },
  updateUser(id, changes) {
    const db = getDb();
    db.users = db.users.map((user) => (user.id === id ? { ...user, ...changes } : user));
    saveDb(db);
    return sanitizeUser(db.users.find((user) => user.id === id));
  },
  getNotifications() {
    return getDb().notifications;
  },
  updateNotification(id, changes) {
    const db = getDb();
    db.notifications = db.notifications.map((item) => (item.id === id ? { ...item, ...changes } : item));
    saveDb(db);
    return db.notifications.find((item) => item.id === id);
  },
  markAllNotificationsRead(userId) {
    const db = getDb();
    db.notifications = db.notifications.map((item) =>
      item.userId === userId ? { ...item, read: true } : item
    );
    saveDb(db);
    return db.notifications;
  }
};
