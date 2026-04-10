import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/client";

export const fetchProjects = createAsyncThunk("projects/fetchProjects", async () => {
  const response = await api.get("/projects");
  return response.data;
});

export const createProject = createAsyncThunk("projects/createProject", async (payload) => {
  const response = await api.post("/projects", payload);
  return response.data;
});

export const updateProject = createAsyncThunk("projects/updateProject", async ({ id, changes }) => {
  const response = await api.put(`/projects/${id}`, changes);
  return response.data;
});

export const deleteProject = createAsyncThunk("projects/deleteProject", async (id) => {
  await api.delete(`/projects/${id}`);
  return id;
});

const projectsSlice = createSlice({
  name: "projects",
  initialState: {
    items: [],
    status: "idle",
    error: null
  },
  reducers: {
    resetProjects: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        state.items = state.items.map((project) => (project.id === action.payload.id ? action.payload : project));
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.items = state.items.filter((project) => project.id !== action.payload);
      });
  }
});

export const { resetProjects } = projectsSlice.actions;
export default projectsSlice.reducer;
