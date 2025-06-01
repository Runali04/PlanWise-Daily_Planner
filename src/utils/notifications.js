// src/utils/notifications.js
import { toast } from 'react-toastify';

export const notifyTaskDueSoon = (task) => {
  toast.info(`⏰ Reminder: Task "${task.title}" is due soon!`);
};

export const notifyTaskOverdue = (task) => {
  toast.error(`⚠️ Task "${task.title}" is overdue!`);
};

export const notifyReminderAlert = (reminder) => {
  toast.success(`🔔 Reminder: "${reminder.title}" scheduled for now!`);
};

//dwqq jeou ewyu tpvy