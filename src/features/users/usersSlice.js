import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/client";

export const fetchUsers = createAsyncThunk("users/fetchUsers", async () => {
  const response = await api.get("/users");
  return response.data;
});

export const createUser = createAsyncThunk("users/createUser", async (payload) => {
  const response = await api.post("/users", payload);
  return response.data;
});

export const updateUser = createAsyncThunk("users/updateUser", async ({ id, changes }) => {
  const response = await api.put(`/users/${id}`, changes);
  return response.data;
});

const usersSlice = createSlice({
  name: "users",
  initialState: {
    items: [],
    status: "idle",
    error: null
  },
  reducers: {
    resetUsers: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.items = state.items.map((user) => (user.id === action.payload.id ? action.payload : user));
      });
  }
});

export const { resetUsers } = usersSlice.actions;
export default usersSlice.reducer;
