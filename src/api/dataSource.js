import { mockDb } from "./mockDb";
import { supabase, isSupabaseConfigured } from "./supabaseClient";

const ensureSupabase = () => {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
  return supabase;
};

const requireNoError = (error, fallbackMessage = "Request failed") => {
  if (error) {
    throw new Error(error.message || fallbackMessage);
  }
};

const notificationPrefsDefault = {
  assignments: true,
  overdue: true,
  comments: true
};

const groupBy = (rows, key) =>
  rows.reduce((accumulator, row) => {
    const bucket = accumulator.get(row[key]) ?? [];
    bucket.push(row);
    accumulator.set(row[key], bucket);
    return accumulator;
  }, new Map());

const mapProfile = (row) => ({
  id: row.id,
  authUserId: row.auth_user_id ?? null,
  name: row.name,
  email: row.email,
  role: row.role,
  active: row.active,
  title: row.title,
  avatar: row.avatar_url ?? "",
  assignedProjectIds: [],
  notificationPrefs: row.notification_prefs ?? notificationPrefsDefault,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const mapProject = (row, memberIds = []) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  deadline: row.deadline,
  status: row.status,
  memberIds,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const mapComment = (row) => ({
  id: row.id,
  userId: row.user_id,
  userName: row.user_name,
  message: row.message,
  createdAt: row.created_at
});

const mapActivity = (row) => ({
  id: row.id,
  message: row.message,
  createdAt: row.created_at
});

const mapTask = (row, comments = [], activity = []) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  assigneeId: row.assignee_id,
  projectId: row.project_id,
  priority: row.priority,
  dueDate: row.due_date,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  comments,
  activity
});

const mapNotification = (row) => ({
  id: row.id,
  userId: row.user_id,
  type: row.type,
  message: row.message,
  read: row.read,
  createdAt: row.created_at
});

const getCurrentSession = async () => {
  const client = ensureSupabase();
  const { data, error } = await client.auth.getSession();
  requireNoError(error, "Unable to restore session.");
  return data.session;
};

const getCurrentProfileId = async () => {
  const session = await getCurrentSession();
  if (!session?.user?.id) return null;
  const profile = await supabaseApi.getProfileByAuthUserId(session.user.id);
  return profile?.id ?? null;
};

const fetchProjectsHydrated = async (projectId) => {
  const client = ensureSupabase();
  let projectsQuery = client.from("projects").select("*").order("deadline", { ascending: true });
  let membersQuery = client.from("project_members").select("project_id,user_id");

  if (projectId) {
    projectsQuery = projectsQuery.eq("id", projectId);
    membersQuery = membersQuery.eq("project_id", projectId);
  }

  const [{ data: projects, error: projectError }, { data: members, error: membersError }] = await Promise.all([
    projectsQuery,
    membersQuery
  ]);

  requireNoError(projectError, "Unable to load projects.");
  requireNoError(membersError, "Unable to load project members.");

  const memberMap = groupBy(members ?? [], "project_id");
  const mapped = (projects ?? []).map((row) =>
    mapProject(
      row,
      (memberMap.get(row.id) ?? []).map((entry) => entry.user_id)
    )
  );
  return projectId ? mapped[0] : mapped;
};

const fetchTasksHydrated = async (taskId) => {
  const client = ensureSupabase();
  let tasksQuery = client.from("tasks").select("*").order("updated_at", { ascending: false });
  let commentsQuery = client.from("task_comments").select("*").order("created_at", { ascending: false });
  let activityQuery = client.from("task_activity").select("*").order("created_at", { ascending: false });

  if (taskId) {
    tasksQuery = tasksQuery.eq("id", taskId);
    commentsQuery = commentsQuery.eq("task_id", taskId);
    activityQuery = activityQuery.eq("task_id", taskId);
  }

  const [
    { data: tasks, error: tasksError },
    { data: comments, error: commentsError },
    { data: activity, error: activityError }
  ] = await Promise.all([tasksQuery, commentsQuery, activityQuery]);

  requireNoError(tasksError, "Unable to load tasks.");
  requireNoError(commentsError, "Unable to load task comments.");
  requireNoError(activityError, "Unable to load task activity.");

  const commentsMap = groupBy((comments ?? []).map((row) => ({ ...row })), "task_id");
  const activityMap = groupBy((activity ?? []).map((row) => ({ ...row })), "task_id");

  const mapped = (tasks ?? []).map((row) =>
    mapTask(
      row,
      (commentsMap.get(row.id) ?? []).map(mapComment),
      (activityMap.get(row.id) ?? []).map(mapActivity)
    )
  );

  return taskId ? mapped[0] : mapped;
};

const fetchProfilesHydrated = async (filters = {}) => {
  const client = ensureSupabase();
  let query = client.from("profiles").select("*").order("created_at", { ascending: false });
  if (filters.authUserId) {
    query = query.eq("auth_user_id", filters.authUserId);
  }
  if (filters.email) {
    query = query.eq("email", filters.email.toLowerCase());
  }

  const { data, error } = await query;
  requireNoError(error, "Unable to load users.");

  const mapped = (data ?? []).map(mapProfile);
  if (filters.authUserId || filters.email) {
    return mapped[0] ?? null;
  }
  return mapped;
};

const getProfileForSessionUser = async (user) => {
  if (!user) return null;
  const byAuthUserId = await fetchProfilesHydrated({ authUserId: user.id });
  if (byAuthUserId) return byAuthUserId;
  if (user.email) {
    return fetchProfilesHydrated({ email: user.email });
  }
  return null;
};

const fetchNotificationsHydrated = async (userId) => {
  const client = ensureSupabase();
  let query = client.from("notifications").select("*").order("created_at", { ascending: false });
  if (userId) {
    query = query.eq("user_id", userId);
  }
  const { data, error } = await query;
  requireNoError(error, "Unable to load notifications.");
  return (data ?? []).map(mapNotification);
};

export const supabaseApi = {
  async login({ email, password }) {
    const client = ensureSupabase();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    requireNoError(error, "Invalid credentials.");
    const profile = await getProfileForSessionUser(data.user);
    if (!profile?.active) {
      await client.auth.signOut();
      throw new Error("This account is inactive.");
    }
    return {
      token: data.session?.access_token ?? "supabase-session",
      user: profile
    };
  },
  async register(payload) {
    const client = ensureSupabase();
    const { data, error } = await client.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          name: payload.name,
          role: payload.role ?? "Employee",
          title: payload.title ?? "Team Member"
        }
      }
    });
    requireNoError(error, "Unable to create account.");

    if (!data.user) {
      throw new Error("Registration did not return a user.");
    }

    if (!data.session) {
      return {
        token: null,
        user: null,
        pendingConfirmation: true,
        message: "Account created. Confirm the email in Supabase, then log in."
      };
    }

    const profile = await getProfileForSessionUser(data.user);
    return {
      token: data.session.access_token,
      user: profile
    };
  },
  async restoreSession() {
    const session = await getCurrentSession();
    if (!session?.user?.id) return null;
    const profile = await getProfileForSessionUser(session.user);
    if (!profile) return null;
    return {
      token: session.access_token ?? "supabase-session",
      user: profile
    };
  },
  async logout() {
    const client = ensureSupabase();
    const { error } = await client.auth.signOut();
    requireNoError(error, "Unable to logout.");
    return true;
  },
  async getProfileByAuthUserId(authUserId) {
    return fetchProfilesHydrated({ authUserId });
  },
  async getProjects() {
    return fetchProjectsHydrated();
  },
  async createProject(payload) {
    const client = ensureSupabase();
    const { memberIds = [], ...projectPayload } = payload;
    const { data, error } = await client
      .from("projects")
      .insert({
        name: projectPayload.name,
        description: projectPayload.description,
        deadline: projectPayload.deadline,
        status: projectPayload.status
      })
      .select("*")
      .single();
    requireNoError(error, "Unable to create project.");

    if (memberIds.length) {
      const { error: memberError } = await client.from("project_members").insert(
        memberIds.map((userId) => ({
          project_id: data.id,
          user_id: userId
        }))
      );
      requireNoError(memberError, "Unable to assign project members.");
    }

    return fetchProjectsHydrated(data.id);
  },
  async updateProject(id, changes) {
    const client = ensureSupabase();
    const { memberIds = [], ...projectChanges } = changes;
    const { error } = await client
      .from("projects")
      .update({
        name: projectChanges.name,
        description: projectChanges.description,
        deadline: projectChanges.deadline,
        status: projectChanges.status
      })
      .eq("id", id);
    requireNoError(error, "Unable to update project.");

    const { error: deleteMembersError } = await client.from("project_members").delete().eq("project_id", id);
    requireNoError(deleteMembersError, "Unable to refresh project members.");

    if (memberIds.length) {
      const { error: insertMembersError } = await client.from("project_members").insert(
        memberIds.map((userId) => ({
          project_id: id,
          user_id: userId
        }))
      );
      requireNoError(insertMembersError, "Unable to refresh project members.");
    }

    return fetchProjectsHydrated(id);
  },
  async deleteProject(id) {
    const client = ensureSupabase();
    const { error } = await client.from("projects").delete().eq("id", id);
    requireNoError(error, "Unable to delete project.");
    return { id };
  },
  async getTasks() {
    return fetchTasksHydrated();
  },
  async createTask(payload) {
    const client = ensureSupabase();
    const currentProfileId = await getCurrentProfileId();
    const { data, error } = await client
      .from("tasks")
      .insert({
        title: payload.title,
        description: payload.description,
        assignee_id: payload.assigneeId,
        project_id: payload.projectId,
        priority: payload.priority,
        due_date: payload.dueDate,
        status: payload.status,
        created_by: currentProfileId
      })
      .select("*")
      .single();
    requireNoError(error, "Unable to create task.");

    const assignee = payload.assigneeId
      ? await client.from("profiles").select("name").eq("id", payload.assigneeId).single()
      : { data: null, error: null };
    requireNoError(assignee.error);

    const { error: activityError } = await client.from("task_activity").insert({
      task_id: data.id,
      message: `Task created and assigned to ${assignee.data?.name ?? "team member"}`
    });
    requireNoError(activityError, "Task created, but activity logging failed.");

    if (payload.assigneeId) {
      const { error: notificationError } = await client.from("notifications").insert({
        user_id: payload.assigneeId,
        type: "assignment",
        message: `You were assigned to ${payload.title}.`
      });
      requireNoError(notificationError, "Task created, but notification delivery failed.");
    }

    return fetchTasksHydrated(data.id);
  },
  async updateTask(id, changes) {
    const client = ensureSupabase();
    const existingTask = await fetchTasksHydrated(id);
    const updatePayload = {
      updated_at: new Date().toISOString()
    };

    if (typeof changes.title !== "undefined") updatePayload.title = changes.title;
    if (typeof changes.description !== "undefined") updatePayload.description = changes.description;
    if (typeof changes.assigneeId !== "undefined") updatePayload.assignee_id = changes.assigneeId;
    if (typeof changes.projectId !== "undefined") updatePayload.project_id = changes.projectId;
    if (typeof changes.priority !== "undefined") updatePayload.priority = changes.priority;
    if (typeof changes.dueDate !== "undefined") updatePayload.due_date = changes.dueDate;
    if (typeof changes.status !== "undefined") updatePayload.status = changes.status;

    const { error } = await client.from("tasks").update(updatePayload).eq("id", id);
    requireNoError(error, "Unable to update task.");

    if (changes.status && changes.status !== existingTask.status) {
      const { error: statusActivityError } = await client.from("task_activity").insert({
        task_id: id,
        message: `Moved to ${changes.status}`
      });
      requireNoError(statusActivityError, "Task updated, but activity logging failed.");
    }

    if (changes.assigneeId && changes.assigneeId !== existingTask.assigneeId) {
      const { error: assigneeNotificationError } = await client.from("notifications").insert({
        user_id: changes.assigneeId,
        type: "assignment",
        message: `You were assigned to ${changes.title ?? existingTask.title}.`
      });
      requireNoError(assigneeNotificationError, "Task updated, but reassignment notification failed.");
    }

    return fetchTasksHydrated(id);
  },
  async deleteTask(id) {
    const client = ensureSupabase();
    const { error } = await client.from("tasks").delete().eq("id", id);
    requireNoError(error, "Unable to delete task.");
    return { id };
  },
  async addTaskComment(id, payload) {
    const client = ensureSupabase();
    const task = await fetchTasksHydrated(id);
    const { error } = await client.from("task_comments").insert({
      task_id: id,
      user_id: payload.userId,
      user_name: payload.userName,
      message: payload.message
    });
    requireNoError(error, "Unable to add comment.");

    const { error: commentActivityError } = await client.from("task_activity").insert({
      task_id: id,
      message: `${payload.userName} added a comment`
    });
    requireNoError(commentActivityError, "Comment added, but activity logging failed.");

    if (task?.assigneeId && task.assigneeId !== payload.userId) {
      const { error: commentNotificationError } = await client.from("notifications").insert({
        user_id: task.assigneeId,
        type: "comment",
        message: `${payload.userName} commented on ${task.title}.`
      });
      requireNoError(commentNotificationError, "Comment added, but assignee notification failed.");
    }

    return fetchTasksHydrated(id);
  },
  async getUsers() {
    return fetchProfilesHydrated();
  },
  async createUser(payload) {
    const client = ensureSupabase();
    const { data, error } = await client
      .from("profiles")
      .insert({
        name: payload.name,
        email: payload.email.toLowerCase(),
        role: payload.role ?? "Employee",
        active: true,
        title: payload.title ?? "Team Member",
        avatar_url: "",
        notification_prefs: notificationPrefsDefault
      })
      .select("*")
      .single();
    requireNoError(error, "Unable to add user profile.");
    return mapProfile(data);
  },
  async updateUser(id, changes) {
    const client = ensureSupabase();
    const payload = {};

    if (typeof changes.name !== "undefined") payload.name = changes.name;
    if (typeof changes.email !== "undefined") payload.email = changes.email.toLowerCase();
    if (typeof changes.role !== "undefined") payload.role = changes.role;
    if (typeof changes.active !== "undefined") payload.active = changes.active;
    if (typeof changes.title !== "undefined") payload.title = changes.title;
    if (typeof changes.avatar !== "undefined") payload.avatar_url = changes.avatar;
    if (typeof changes.notificationPrefs !== "undefined") payload.notification_prefs = changes.notificationPrefs;

    const { data, error } = await client.from("profiles").update(payload).eq("id", id).select("*").single();
    requireNoError(error, "Unable to update user.");

    const currentSession = await getCurrentSession();
    const currentProfile = currentSession?.user?.id ? await getProfileForSessionUser(currentSession.user) : null;
    if (currentProfile?.id === id && changes.password) {
      const { error: passwordError } = await client.auth.updateUser({ password: changes.password });
      requireNoError(passwordError, "Profile updated, but password change failed.");
    }

    return mapProfile(data);
  },
  async getNotifications() {
    const currentProfileId = await getCurrentProfileId();
    if (!currentProfileId) return [];
    return fetchNotificationsHydrated(currentProfileId);
  },
  async updateNotification(id, changes) {
    const client = ensureSupabase();
    const { data, error } = await client.from("notifications").update(changes).eq("id", id).select("*").single();
    requireNoError(error, "Unable to update notification.");
    return mapNotification(data);
  },
  async markAllNotificationsRead(userId) {
    const client = ensureSupabase();
    const { error } = await client.from("notifications").update({ read: true }).eq("user_id", userId);
    requireNoError(error, "Unable to mark notifications as read.");
    return fetchNotificationsHydrated(userId);
  }
};

export const dataSource = isSupabaseConfigured ? supabaseApi : mockDb;
export const backendMode = isSupabaseConfigured ? "supabase" : "mock";
