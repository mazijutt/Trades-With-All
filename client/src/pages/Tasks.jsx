import { useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { compressImage } from '../lib/image';
import {
  ClipboardList,
  RefreshCw,
  Gift,
  CalendarDays,
  Upload,
  Camera,
  CheckCircle,
  XCircle,
  Clock,
  X,
  Loader2,
  Check,
} from 'lucide-react';

const getId = (item) => item?._id || item?.id || '';

function StatusBadge({ status }) {
  if (status === 'approved') {
    return (
      <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-[10px] font-bold">
        <CheckCircle className="w-3 h-3" />
        Approved
      </span>
    );
  }

  if (status === 'rejected') {
    return (
      <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 text-[10px] font-bold">
        <XCircle className="w-3 h-3" />
        Rejected
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold">
      <Clock className="w-3 h-3" />
      Pending
    </span>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [activeTask, setActiveTask] = useState(null);
  const [screenshot, setScreenshot] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError('');

    try {
      const [tasksRes, submissionsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/tasks/my/submissions'),
      ]);

      setTasks(Array.isArray(tasksRes.data) ? tasksRes.data : []);
      setSubmissions(
        Array.isArray(submissionsRes.data) ? submissionsRes.data : []
      );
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
    fetchData();
  }, []);

  /* Latest submission for each task */
  const submissionByTask = useMemo(() => {
    const map = {};

    for (const sub of submissions) {
      const taskId =
        typeof sub.task_id === 'object' ? sub.task_id?._id : sub.task_id;
      const key = String(taskId || '');

      if (!key) continue;

      /* Server returns newest first, so keep the first one */
      if (!map[key]) map[key] = sub;
    }

    return map;
  }, [submissions]);

  const openTask = (task) => {
    const existing = submissionByTask[String(getId(task))];

    setActiveTask(task);
    setScreenshot('');
    setNote(existing?.note || '');
    setSubmitError('');
    setSubmitSuccess(false);
  };

  const closeModal = () => {
    if (submitting) return;
    setActiveTask(null);
    setScreenshot('');
    setNote('');
    setSubmitError('');
    setSubmitSuccess(false);
  };

  const handleScreenshot = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setSubmitError('');

    try {
      const image = await compressImage(file, { maxSize: 1200, quality: 0.8 });
      setScreenshot(image);
    } catch (err) {
      setSubmitError(err.message || 'Screenshot attach nahi ho paya.');
    }
  };

  const handleSubmit = async () => {
    if (!activeTask) return;

    setSubmitError('');

    if (!screenshot) {
      setSubmitError('Task complete karne ke liye screenshot attach karein.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post(`/tasks/${getId(activeTask)}/submit`, {
        image: screenshot,
        note: note.trim(),
      });

      setSubmitSuccess(true);
      await fetchData();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message ||
          'Task submit nahi ho paya. Dobara koshish karein.'
      );
    } finally {
      setSubmitting(false);
    }
  };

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
          onClick={() => fetchData(true)}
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
          {tasks.map((task) => {
            const id = getId(task);
            const submission = submissionByTask[String(id)];
            const status = submission?.status;
            const approved = status === 'approved';

            return (
              <div
                key={id}
                className="bg-white rounded-xl border border-sky-100 shadow-sm overflow-hidden flex flex-col"
              >
                {task.image && (
                  <div className="w-full aspect-video bg-sky-50 overflow-hidden">
                    <img
                      src={task.image}
                      alt={task.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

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

                  <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                    {status ? (
                      <StatusBadge status={status} />
                    ) : (
                      <span className="text-[10px] text-gray-400">
                        Screenshot required
                      </span>
                    )}

                    {approved ? (
                      <span className="flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-semibold">
                        <Check className="w-4 h-4" />
                        Completed
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openTask(task)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition-colors"
                      >
                        <Camera className="w-4 h-4" />
                        {status === 'pending'
                          ? 'Update Proof'
                          : status === 'rejected'
                          ? 'Resubmit'
                          : 'Complete Task'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUBMIT PROOF MODAL */}
      {activeTask && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
            onClick={closeModal}
          />

          <div className="relative w-full sm:max-w-md max-h-[90vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]">
            <div className="flex items-center gap-3 px-5 pt-5 pb-3 border-b border-sky-100">
              <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
                <Camera className="w-5 h-5 text-sky-500" />
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="text-base font-heading font-bold text-gray-900 truncate">
                  {activeTask.title}
                </h2>
                <p className="text-[11px] text-gray-400">
                  Task complete karne ke liye screenshot bhejein
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {submitSuccess ? (
                <div className="flex flex-col items-center text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3">
                    <CheckCircle className="w-8 h-8 text-emerald-500" />
                  </div>
                  <p className="text-gray-900 font-semibold">
                    Task submit ho gaya!
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Admin aapka screenshot review karega. Status yahan update
                    hoga.
                  </p>
                </div>
              ) : (
                <>
                  {activeTask.description && (
                    <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-line bg-sky-50/60 border border-sky-100 rounded-xl p-3">
                      {activeTask.description}
                    </p>
                  )}

                  <div>
                    <label className="text-gray-400 text-[10px] uppercase tracking-wide mb-2 block">
                      Screenshot (required)
                    </label>

                    {screenshot ? (
                      <div className="relative rounded-xl overflow-hidden border border-sky-100 bg-sky-50">
                        <img
                          src={screenshot}
                          alt="Screenshot preview"
                          className="w-full max-h-56 object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => setScreenshot('')}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                          aria-label="Remove screenshot"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center gap-2 w-full py-7 rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 text-sky-500 cursor-pointer hover:bg-sky-50 transition-colors">
                        <Upload className="w-6 h-6" />
                        <span className="text-xs font-semibold">
                          Screenshot attach karein
                        </span>
                        <span className="text-[10px] text-gray-400">
                          JPG / PNG, max 8MB (auto compress)
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScreenshot}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  <div>
                    <label className="text-gray-400 text-[10px] uppercase tracking-wide mb-2 block">
                      Note (optional)
                    </label>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      placeholder="Kuch likhna ho to likhein..."
                      className="w-full border border-sky-100 rounded-lg px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y"
                    />
                  </div>

                  {submitError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                      {submitError}
                    </div>
                  )}

                  <p className="text-[10px] text-gray-400 leading-relaxed">
                    Ek din me ek task ka proof submit hota hai. Dobara submit
                    karne par aapka purana proof update ho jayega aur admin
                    dobara review karega.
                  </p>
                </>
              )}
            </div>

            <div className="px-5 py-4 border-t border-sky-100">
              {submitSuccess ? (
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition-colors"
                >
                  Done
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={submitting}
                    className="flex-1 py-2.5 rounded-xl border border-sky-100 bg-white text-gray-500 text-sm font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || !screenshot}
                    className="flex-[2] flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    Submit Task
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
