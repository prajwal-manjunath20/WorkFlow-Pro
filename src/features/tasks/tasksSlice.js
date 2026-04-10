import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/client";

export const fetchTasks = createAsyncThunk("tasks/fetchTasks", async () => {
  const response = await api.get("/tasks");
  return response.data;
});

export const createTask = createAsyncThunk("tasks/createTask", async (payload) => {
  const response = await api.post("/tasks", payload);
  return response.data;
});

export const updateTask = createAsyncThunk("tasks/updateTask", async ({ id, changes }) => {
  const response = await api.put(`/tasks/${id}`, changes);
  return response.data;
});

export const deleteTask = createAsyncThunk("tasks/deleteTask", async (id) => {
  await api.delete(`/tasks/${id}`);
  return id;
});

export const addTaskComment = createAsyncThunk("tasks/addTaskComment", async ({ id, payload }) => {
  const response = await api.post(`/tasks/${id}/comment`, payload);
  return response.data;
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState: {
    items: [],
    status: "idle",
    error: null
  },
  reducers: {
    resetTasks: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.items = state.items.map((task) => (task.id === action.payload.id ? action.payload : task));
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((task) => task.id !== action.payload);
      })
      .addCase(addTaskComment.fulfilled, (state, action) => {
        state.items = state.items.map((task) => (task.id === action.payload.id ? action.payload : task));
      });
  }
});

export const { resetTasks } = tasksSlice.actions;
export default tasksSlice.reducer;
