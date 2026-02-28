import api from "@/lib/api";
import type { Notification } from "@/lib/storage";

export async function fetchNotifications(): Promise<Notification[]> {
  const res = await api.get("/v1/notifications");
  return (res.data.notifications || []) as Notification[];
}

export async function markNotificationRead(id: string | number): Promise<void> {
  await api.post(`/v1/notifications/${id}/mark-read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.post("/v1/notifications/mark-all-read");
}

