import express from 'express';
import Setting from '../models/Setting.js';
import AppInstall from '../models/AppInstall.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

const DEFAULT_APK_URL =
  process.env.APP_APK_URL ||
  'https://trades-with-all-1.onrender.com/downloads/GeminiTrades.apk';

const DEFAULTS = {
  app_version_code: 9,
  app_version_name: '1.8',
  app_apk_url: DEFAULT_APK_URL,
  app_update_message:
    'New version (v1.8) is available - app install tracking and improvements. Please update.',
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

/*
 * REGISTER APP INSTALL / LAUNCH (public)
 * Called by the native app on every launch.
 */
router.post('/install', async (req, res) => {
  try {
    const installId = String(req.body.install_id || '').trim();

    if (!installId || installId.length > 120) {
      return res.status(400).json({ message: 'Valid install_id is required' });
    }

    const platform = String(req.body.platform || 'unknown').slice(0, 20);
    const appVersion = String(req.body.app_version || '').slice(0, 30);

    await AppInstall.findOneAndUpdate(
      { install_id: installId },
      {
        $set: {
          platform,
          app_version: appVersion,
          last_seen: new Date(),
        },
        $inc: { launch_count: 1 },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/*
 * APP INSTALL STATS (admin)
 */
router.get('/installs', protect, adminOnly, async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [total, activeToday, activeWeek, android, recent] = await Promise.all([
      AppInstall.countDocuments({}),
      AppInstall.countDocuments({ last_seen: { $gte: startOfToday } }),
      AppInstall.countDocuments({ last_seen: { $gte: weekAgo } }),
      AppInstall.countDocuments({ platform: 'android' }),
      AppInstall.find({})
        .sort({ last_seen: -1 })
        .limit(50)
        .select('platform app_version launch_count last_seen createdAt')
        .lean(),
    ]);

    res.set('Cache-Control', 'no-store');
    res.json({ total, activeToday, activeWeek, android, recent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
