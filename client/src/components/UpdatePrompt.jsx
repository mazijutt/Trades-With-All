import { useEffect, useState } from 'react';
import { Download, Rocket, X } from 'lucide-react';
import api from '../lib/api';
import { APP_VERSION_CODE, APP_VERSION_NAME } from '../lib/appVersion';

export default function UpdatePrompt() {
  const [update, setUpdate] = useState(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let alive = true;

    const check = async () => {
      try {
        const { data } = await api.get('/app/version');

        if (!alive || !data) return;

        const latest = Number(data.versionCode) || 0;

        if (latest <= APP_VERSION_CODE) return;

        if (!data.force) {
          try {
            const dismissed = localStorage.getItem(
              `app_update_dismissed_${latest}`
            );
            if (dismissed) return;
          } catch {
            /* private mode */
          }
        }

        setUpdate(data);
      } catch {
        /* network issue: ignore */
      }
    };

    check();

    return () => {
      alive = false;
    };
  }, []);

  if (!update || hidden) return null;

  const openDownload = () => {
    const url = update.apkUrl;

    /* Capacitor: "_system" opens the phone browser, which downloads the APK. */
    const win = window.open(url, '_system');

    if (!win) {
      window.open(url, '_blank');
    }
  };

  const dismiss = () => {
    if (update.force) return;

    try {
      localStorage.setItem(
        `app_update_dismissed_${update.versionCode}`,
        '1'
      );
    } catch {
      /* ignore */
    }

    setHidden(true);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-5 animate-fade-in">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-sky-50 flex items-center justify-center flex-shrink-0">
            <Rocket className="w-6 h-6 text-sky-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-gray-800">
              New Update Available
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              v{APP_VERSION_NAME} → v{update.versionName}
            </p>
          </div>

          {!update.force && (
            <button
              onClick={dismiss}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <p className="text-sm text-gray-600 mt-3 leading-relaxed">
          {update.message}
        </p>

        <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">
          APK download hone ke baad file ko open karke Install dabayein. Aapka
          login aur data safe rahega.
        </p>

        <div className="flex gap-2 mt-4">
          {!update.force && (
            <button
              onClick={dismiss}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              Later
            </button>
          )}

          <button
            onClick={openDownload}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-sky-500 text-white hover:bg-sky-600 transition-colors"
          >
            <Download size={16} />
            Update Now
          </button>
        </div>
      </div>
    </div>
  );
}
