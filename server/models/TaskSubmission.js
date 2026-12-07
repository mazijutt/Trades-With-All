import mongoose from 'mongoose';

const taskSubmissionSchema = new mongoose.Schema(
  {
    task_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
      index: true,
    },

    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    /* Snapshot of user details at submission time */
    user_name: { type: String, default: '' },
    user_email: { type: String, default: '' },
    user_mobile: { type: String, default: '' },

    /* Screenshot proof (compressed data URL) */
    image: { type: String, required: true },

    note: { type: String, default: '', trim: true },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },

    /* One submission per task per user per day (YYYY-MM-DD, IST) */
    day: { type: String, required: true },
  },
  { timestamps: true }
);

taskSubmissionSchema.index({ task_id: 1, user_id: 1, day: 1 }, { unique: true });
taskSubmissionSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('TaskSubmission', taskSubmissionSchema);
