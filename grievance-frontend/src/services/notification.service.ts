// Notification Service for managing user notifications
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  time: string;
  read: boolean;
  userId?: string;
  grievanceId?: string;
}

export interface NotificationResponse {
  success: boolean;
  data: Notification[];
  message: string;
}

// Helper function to check browser environment
function checkBrowserEnvironment() {
  if (typeof window === "undefined") {
    throw new Error("This function can only be called in the browser");
  }
}

// Helper function to get auth headers
function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };
}

// Base API URL
const BASE_URL = "https://grievanceportal.vercel.app/api/v1";

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: "1",
    title: "Grievance Status Update",
    message:
      "Your grievance #GRV001 has been acknowledged and assigned to the IT Department.",
    type: "info",
    time: "2024-08-02T09:30:00Z",
    read: false,
    grievanceId: "GRV001",
  },
  {
    id: "2",
    title: "Response Received",
    message: "Library Admin has responded to your book return issue (GRV002).",
    type: "success",
    time: "2024-08-01T14:20:00Z",
    read: false,
    grievanceId: "GRV002",
  },
  {
    id: "3",
    title: "Grievance Resolved",
    message: "Your hostel maintenance request has been successfully resolved.",
    type: "success",
    time: "2024-07-31T16:45:00Z",
    read: true,
    grievanceId: "GRV003",
  },
  {
    id: "4",
    title: "Action Required",
    message: "Additional information needed for your fee payment issue.",
    type: "warning",
    time: "2024-07-30T11:15:00Z",
    read: true,
    grievanceId: "GRV004",
  },
  {
    id: "5",
    title: "New Portal Feature",
    message: "You can now track grievance history and download reports.",
    type: "info",
    time: "2024-07-29T10:00:00Z",
    read: true,
  },
];

// Fetch user notifications
export async function getUserNotifications(): Promise<NotificationResponse> {
  checkBrowserEnvironment();

  // TODO: Uncomment when ready to use real API
  /*
  try {
    const response = await fetch(`${BASE_URL}/notifications/my-notifications`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notifications");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return {
      success: false,
      data: [],
      message: "Failed to fetch notifications",
    };
  }
  */

  // Simulate API delay
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        data: mockNotifications,
        message: "Notifications fetched successfully",
      });
    }, 500);
  });
}

// Mark notification as read
export async function markNotificationAsRead(
  notificationId: string
): Promise<boolean> {
  checkBrowserEnvironment();

  // TODO: Uncomment when ready to use real API
  /*
  try {
    const response = await fetch(
      `${BASE_URL}/notifications/${notificationId}/read`,
      {
        method: "PATCH",
        headers: getAuthHeaders(),
      }
    );

    return response.ok;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return false;
  }
  */

  // Simulate API delay and success
  return new Promise((resolve) => {
    setTimeout(() => {
      // Update mock data
      const notification = mockNotifications.find(
        (n) => n.id === notificationId
      );
      if (notification) {
        notification.read = true;
      }
      resolve(true);
    }, 200);
  });
}

// Mark all notifications as read
export async function markAllNotificationsAsRead(): Promise<boolean> {
  checkBrowserEnvironment();

  // TODO: Uncomment when ready to use real API
  /*
  try {
    const response = await fetch(`${BASE_URL}/notifications/mark-all-read`, {
      method: "PATCH",
      headers: getAuthHeaders(),
    });

    return response.ok;
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return false;
  }
  */

  // Simulate API delay and success
  return new Promise((resolve) => {
    setTimeout(() => {
      // Update all mock notifications as read
      mockNotifications.forEach((notification) => {
        notification.read = true;
      });
      resolve(true);
    }, 300);
  });
}

// Delete notification
export async function deleteNotification(
  notificationId: string
): Promise<boolean> {
  checkBrowserEnvironment();

  // TODO: Uncomment when ready to use real API
  /*
  try {
    const response = await fetch(
      `${BASE_URL}/notifications/${notificationId}`,
      {
        method: "DELETE",
        headers: getAuthHeaders(),
      }
    );

    return response.ok;
  } catch (error) {
    console.error("Error deleting notification:", error);
    return false;
  }
  */

  // Simulate API delay and success
  return new Promise((resolve) => {
    setTimeout(() => {
      // Remove notification from mock data
      const index = mockNotifications.findIndex((n) => n.id === notificationId);
      if (index > -1) {
        mockNotifications.splice(index, 1);
      }
      resolve(true);
    }, 200);
  });
}

// Get notification count
export async function getUnreadNotificationCount(): Promise<number> {
  checkBrowserEnvironment();

  // TODO: Uncomment when ready to use real API
  /*
  try {
    const response = await fetch(`${BASE_URL}/notifications/unread-count`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notification count");
    }

    const data = await response.json();
    return data.count || 0;
  } catch (error) {
    console.error("Error fetching notification count:", error);
    return 0;
  }
  */

  // Simulate API delay and return unread count from mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      const unreadCount = mockNotifications.filter((n) => !n.read).length;
      resolve(unreadCount);
    }, 100);
  });
}
