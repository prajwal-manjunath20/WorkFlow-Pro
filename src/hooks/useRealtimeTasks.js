import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { supabase, isSupabaseConfigured } from "../api/supabaseClient";
import { fetchTasks } from "../features/tasks/tasksSlice";

/**
 * Subscribes to Supabase Realtime on the tasks table.
 * On INSERT/UPDATE/DELETE it re-fetches the full task list so comments
 * and activity logs are also kept fresh.
 * Returns { isLive } — true when the subscription channel is active.
 */
export const useRealtimeTasks = () => {
  const dispatch = useDispatch();
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    const channel = supabase
      .channel("realtime-tasks")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks" },
        () => {
          // Re-fetch the full hydrated list so comments/activity stay in sync
          dispatch(fetchTasks());
        }
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      channel.unsubscribe();
      setIsLive(false);
    };
  }, [dispatch]);

  return { isLive };
};
