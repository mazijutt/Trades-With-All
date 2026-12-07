import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: '',
      trim: true,
    },

    /* Image can be a remote URL or a compressed data URL uploaded from admin */
    image: {
      type: String,
      default: '',
    },

    /* Optional reward text, e.g. "₹50 bonus" */
    reward: {
      type: String,
      default: '',
      trim: true,
    },

    is_active: {
      type: Boolean,
      default: true,
    },

    sort_order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

taskSchema.index({ is_active: 1, sort_order: 1 });

export default mongoose.model('Task', taskSchema);
