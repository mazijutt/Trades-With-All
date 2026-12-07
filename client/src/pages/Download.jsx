import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download as DownloadIcon,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import api from '../lib/api';

const DEFAULT_APK_URL =
  'https://trades-with-all-1.onrender.com/downloads/GeminiTrades.apk';

export default function Download() {
  const [apkUrl, setApkUrl] = useState(DEFAULT_APK_URL);
  const [versionName, setVersionName] = useState('1.2');

  useEffect(() => {
    let alive = true;

    api
      .get('/app/version')
      .then(({ data }) => {
        if (!alive || !data) return;
        if (data.apkUrl) setApkUrl(data.apkUrl);
        if (data.versionName) setVersionName(String(data.versionName));
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-white">
      <header className="max-w-3xl mx-auto px-4 py-5 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-gray-500 hover:text-sky-600 text-sm font-medium"
        >
          <ArrowLeft size={16} />
          Back
        </Link>

        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="Gemini Trades" className="w-8 h-8 object-contain" />
          <span className="font-bold text-sky-600 text-sm">Gemini Trades</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pb-16">
        <div className="bg-white rounded-2xl border border-sky-100 shadow-sm p-6 sm:p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center p-2">
            <img src="/logo.png" alt="Gemini Trades" className="w-full h-full object-contain" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 font-heading mt-4">
            Gemini Trades Android App
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Version {versionName} · Android 8.0+
          </p>

          <a
            href={apkUrl}
            className="inline-flex items-center justify-center gap-2 mt-6 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold shadow-lg shadow-sky-500/25 transition-colors"
          >
            <DownloadIcon size={18} />
            Download APK
          </a>

          <p className="text-xs text-gray-400 mt-3">
            File size ~3.6 MB · Direct download, no Play Store needed
          </p>

          <div className="grid sm:grid-cols-3 gap-3 mt-8 text-left">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <Smartphone className="w-5 h-5 text-sky-500" />
              <p className="text-sm font-semibold text-gray-800 mt-2">1. Download</p>
              <p className="text-xs text-gray-500 mt-1">
                APK download karein (Chrome ya kisi bhi browser se).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <ShieldCheck className="w-5 h-5 text-sky-500" />
              <p className="text-sm font-semibold text-gray-800 mt-2">2. Allow install</p>
              <p className="text-xs text-gray-500 mt-1">
                Settings → Apps → Special access → Install unknown apps →
                browser ko allow karein.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <CheckCircle2 className="w-5 h-5 text-sky-500" />
              <p className="text-sm font-semibold text-gray-800 mt-2">3. Install</p>
              <p className="text-xs text-gray-500 mt-1">
                Downloaded file open karein aur Install dabayein.
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-sky-50 border border-sky-100 text-left">
            <p className="text-sm font-semibold text-sky-700">Update kar rahe hain?</p>
            <p className="text-xs text-sky-700/80 mt-1 leading-relaxed">
              Purana app uninstall karne ki zaroorat nahi — bas naya APK
              install karein, wo purane app ke upar update ho jayega. Aapka
              login aur data safe rahega. Agar phone “App not installed”
              error de, to pehle purana app uninstall karein (aapka account
              data server par safe hota hai).
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
