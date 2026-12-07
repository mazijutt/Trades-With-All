import { useEffect, useState } from 'react';
import api from '../lib/api';
import {
  ClipboardList,
  RefreshCw,
  Gift,
  CalendarDays,
} from 'lucide-react';

function TaskImage({ src, alt }) {
  if (!src) return null;

  return (
    <div className="w-full aspect-video bg-sky-50 overflow-hidden">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError('');

    try {
      const res = await api.get('/tasks');
      setTasks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Tasks load nahi ho paye. Dobara koshish karein.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-5 h-5 text-sky-500" />
          </div>
          <div>
            <h1 className="text-xl font-heading font-bold text-gray-900">
              Daily Tasks
            </h1>
            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" />
              {today}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchTasks(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-sky-100 text-sky-600 text-xs font-semibold shadow-sm hover:bg-sky-50 transition-colors disabled:opacity-60"
        >
          <RefreshCw
            className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center mb-4">
            <ClipboardList className="w-10 h-10 text-sky-300" />
          </div>
          <p className="text-gray-500 font-medium">Abhi koi task nahi hai</p>
          <p className="text-gray-400 text-sm mt-1">
            Naye tasks yahan dikhenge. Thodi der baad check karein.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <div
              key={task._id || task.id}
              className="bg-white rounded-xl border border-sky-100 shadow-sm overflow-hidden flex flex-col"
            >
              <TaskImage src={task.image} alt={task.title} />

              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-gray-900 text-sm leading-snug">
                    {task.title}
                  </h2>

                  {task.reward && (
                    <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold whitespace-nowrap">
                      <Gift className="w-3 h-3" />
                      {task.reward}
                    </span>
                  )}
                </div>

                {task.description && (
                  <p className="mt-2 text-xs text-gray-500 leading-relaxed whitespace-pre-line">
                    {task.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
