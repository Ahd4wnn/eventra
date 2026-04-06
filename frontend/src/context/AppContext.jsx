import React, { createContext, useState, useEffect } from 'react';
import { getGuests, getGuestStats, getAnnouncements, getSchedule, getAdminSettings } from '../api';

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [guests, setGuests] = useState([]);
  const [guestStats, setGuestStats] = useState({ total: 0, checked_in: 0, pending: 0 });
  const [announcements, setAnnouncements] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [settings, setSettings] = useState(null);

  const refreshGuests = async () => {
    try {
      const guestsData = await getGuests();
      setGuests(guestsData);
      const statsData = await getGuestStats();
      setGuestStats(statsData);
    } catch (e) {
      console.error("Failed to refresh guests:", e);
    }
  };

  const refreshAnnouncements = async () => {
    try {
      const annData = await getAnnouncements();
      setAnnouncements(annData);
    } catch (e) {
      console.error("Failed to refresh announcements:", e);
    }
  };

  const refreshSchedule = async () => {
    try {
      const schedData = await getSchedule();
      setSchedule(schedData);
    } catch (e) {
      console.error("Failed to refresh schedule:", e);
    }
  };

  const refreshSettings = async () => {
    try {
      const setData = await getAdminSettings();
      setSettings(setData);
    } catch (e) {
      console.error("Failed to refresh settings:", e);
    }
  };

  useEffect(() => {
    refreshGuests();
    refreshAnnouncements();
    refreshSchedule();
    refreshSettings();
  }, []);

  return (
    <AppContext.Provider value={{
      guests, setGuests,
      guestStats, setGuestStats,
      announcements, setAnnouncements,
      schedule, setSchedule,
      settings, setSettings,
      refreshGuests,
      refreshAnnouncements,
      refreshSchedule,
      refreshSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};
