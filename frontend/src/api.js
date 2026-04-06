import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api'
});

export const getGuests = async () => {
  const { data } = await api.get('/guests');
  return data;
};

export const getGuestStats = async () => {
  const { data } = await api.get('/guests/stats');
  return data;
};

export const checkinGuest = async (id) => {
  const { data } = await api.patch(`/guests/${id}/checkin`);
  return data;
};

export const getSchedule = async () => {
  const { data } = await api.get('/schedule');
  return data;
};

export const getAnnouncements = async () => {
  const { data } = await api.get('/announcements');
  return data;
};

export const postAnnouncement = async (announcementData) => {
  const { data } = await api.post('/announcements', announcementData);
  return data;
};

export const deleteAnnouncement = async (id) => {
  const { data } = await api.delete(`/announcements/${id}`);
  return data;
};

export const pinAnnouncement = async (id) => {
  const { data } = await api.patch(`/announcements/${id}/pin`);
  return data;
};

export const getAdminSettings = async () => {
  const { data } = await api.get('/admin/settings');
  return data;
};

export const updateAdminSettings = async (settingsData) => {
  const { data } = await api.put('/admin/settings', settingsData);
  return data;
};

export const postScheduleItem = async (scheduleData) => {
  const { data } = await api.post('/schedule', scheduleData);
  return data;
};

export const updateScheduleItem = async (id, scheduleData) => {
  const { data } = await api.put(`/schedule/${id}`, scheduleData);
  return data;
};

export const deleteScheduleItem = async (id) => {
  const { data } = await api.delete(`/schedule/${id}`);
  return data;
};

export const verifyReceipt = async (formData) => {
  const { data } = await api.post('/register/verify-receipt', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return data;
};

export const clearRegistrations = async () => {
  const { data } = await api.delete('/admin/clear-registrations');
  return data;
};

export const clearAnnouncements = async () => {
  const { data } = await api.delete('/admin/clear-announcements');
  return data;
};

export const clearSchedule = async () => {
  const { data } = await api.delete('/admin/clear-schedule');
  return data;
};

export default api;
