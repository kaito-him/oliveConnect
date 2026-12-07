import { http } from './httpClient.js';
import { Notification } from '../models/Notification.js';

export const notificationService = {
  /** @param {boolean} [nonLues] only the unread ones */
  async list(nonLues = false) {
    return Notification.listFromXml(await http.get(`/notifications?nonLues=${nonLues ? 'true' : 'false'}`));
  },

  async unreadCount() {
    return Notification.countFromXml(await http.get('/notifications/unread-count'));
  },

  async markRead(id) {
    return Notification.fromXml(await http.post(`/notifications/${encodeURIComponent(id)}/lue`, null));
  },

  async markAllRead() {
    await http.post('/notifications/lire-tout', null);
  },
};
