import { useLiveShared } from '../lib/useLive';

// إعدادات الموقع والنبذة — تُدار من لوحة التحكم
export function useSite() {
  const { data, loading } = useLiveShared('settings');
  const rows = data || [];
  return {
    loading,
    about: rows.find((r) => r.id === 'about') || null,
    site: rows.find((r) => r.id === 'site') || null,
  };
}