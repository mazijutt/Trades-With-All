import express from 'express';
import Setting from '../models/Setting.js';

const router = express.Router();

const DEFAULT_APK_URL =
  process.env.APP_APK_URL ||
  'https://trades-with-all-1.onrender.com/downloads/GeminiTrades.apk';

const DEFAULTS = {
  app_version_code: 8,
  app_version_name: '1.7',
  app_apk_url: DEFAULT_APK_URL,
  app_update_message:
    'New version (v1.7) is available - complete tasks with screenshots and review submissions in the admin panel. Please update.',
  app_force_update: false,
};

const KEYS = Object.keys(DEFAULTS);

/* =========================
   APP UPDATE INFO (public)
========================= */
router.get('/version', async (req, res) => {
  try {
    const rows = await Setting.find({ key: { $in: KEYS } });
    const data = { ...DEFAULTS };

    for (const row of rows) {
      if (row.value !== undefined && row.value !== null && row.value !== '') {
        data[row.key] = row.value;
      }
    }

    res.set('Cache-Control', 'no-store');
    res.json({
      versionCode: Number(data.app_version_code) || DEFAULTS.app_version_code,
      versionName: String(data.app_version_name || DEFAULTS.app_version_name),
      apkUrl: String(data.app_apk_url || DEFAULT_APK_URL),
      message: String(data.app_update_message || DEFAULTS.app_update_message),
      force:
        data.app_force_update === true ||
        String(data.app_force_update) === 'true',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
