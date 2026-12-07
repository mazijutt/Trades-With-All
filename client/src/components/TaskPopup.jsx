import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { ClipboardList, X, ArrowRight } from 'lucide-react';

/*
 * Shows the daily task list every time the app opens (Layout mounts).
 * No dismissal is stored, so the popup appears on every fresh open.
 */
export default function TaskPopup() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchTasks = async () => {
      try {
        const res = await api.get('/tasks');
        const list = Array.isArray(res.data) ? res.data : [];
        if (!cancelled && list.length > 0) {
          setTasks(list);
          setOpen(true);
        }
      } catch {
        /* silently ignore: popup is not critical */
      }
    };

    fetchTasks();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!open) return null;

  const goToTasks = () => {
    setOpen(false);
    navigate('/dashboard/tasks');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />

      <div className="relative w-full sm:max-w-md max-h-[85vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-3 px-5 pt-5 pb-3 border-b border-sky-100">
          <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-5 h-5 text-sky-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-heading font-bold text-gray-900">
              Aaj ke Daily Tasks
            </h2>
            <p className="text-[11px] text-gray-400">
              Admin ki taraf se naye tasks
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
            aria-label="Close tasks popup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {tasks.map((task) => (
            <div
              key={task._id || task.id}
              className="flex items-start gap-3 rounded-xl border border-sky-100 bg-sky-50/40 p-3"
            >
              {task.image ? (
                <img
                  src={task.image}
                  alt={task.title}
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-sky-100"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-sky-100 flex items-center justify-center flex-shrink-0">
                  <ClipboardList className="w-6 h-6 text-sky-400" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 leading-snug">
                  {task.title}
                </p>

                {task.description && (
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-3 whitespace-pre-line">
                    {task.description}
                  </p>
                )}

                {task.reward && (
                  <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold">
                    {task.reward}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-sky-100 flex gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex-1 py-2.5 rounded-xl border border-sky-100 bg-white text-gray-500 text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            Band Karein
          </button>

          <button
            type="button"
            onClick={goToTasks}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition-colors"
          >
            Saare Tasks
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
