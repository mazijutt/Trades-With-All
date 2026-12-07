import mongoose from 'mongoose';

const appInstallSchema = new mongoose.Schema(
  {
    install_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    platform: {
      type: String,
      default: 'android',
    },

    app_version: {
      type: String,
      default: '',
    },

    launch_count: {
      type: Number,
      default: 0,
    },

    last_seen: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

appInstallSchema.index({ last_seen: -1 });

export default mongoose.model('AppInstall', appInstallSchema);
