import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/client";

export const fetchNotifications = createAsyncThunk("notifications/fetchNotifications", async () => {
  const response = await api.get("/notifications");
  return response.data;
});

export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",
  async (id) => {
    const response = await api.put(`/notifications/${id}`, { read: true });
    return response.data;
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllNotificationsRead",
  async (userId) => {
    const response = await api.put(`/notifications/all-read/${userId}`);
    return response.data;
  }
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState: {
    items: [],
    status: "idle",
    error: null
  },
  reducers: {
    resetNotifications: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.items = state.items.map((item) => (item.id === action.payload.id ? action.payload : item));
      })
      .addCase(markAllNotificationsRead.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  }
});

export const { resetNotifications } = notificationsSlice.actions;
export default notificationsSlice.reducer;
