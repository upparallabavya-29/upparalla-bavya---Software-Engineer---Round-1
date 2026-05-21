const mongoose = require('mongoose');

const ACTIVITY_ACTIONS = {
  LOGIN: 'LOGIN',
  TASK_CREATED: 'TASK_CREATED',
  TASK_UPDATED: 'TASK_UPDATED',
  TASK_DELETED: 'TASK_DELETED',
  USER_DELETED: 'USER_DELETED',
  STATUS_CHANGED: 'STATUS_CHANGED',
  REGISTER: 'REGISTER',
};

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: Object.values(ACTIVITY_ACTIONS),
      required: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
    details: {
      type: String,
      default: '',
    },
    ipAddress: {
      type: String,
      default: '',
    },
    deviceInfo: {
      type: String,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

// Indexes for efficient queries
activityLogSchema.index({ userId: 1 });
activityLogSchema.index({ action: 1 });
activityLogSchema.index({ timestamp: -1 });
activityLogSchema.index({ userId: 1, action: 1 });
activityLogSchema.index({ taskId: 1 });

// Auto-create log helper
activityLogSchema.statics.createLog = async function ({
  userId,
  action,
  taskId = null,
  details = '',
  ipAddress = '',
  deviceInfo = '',
}) {
  try {
    await this.create({ userId, action, taskId, details, ipAddress, deviceInfo });
  } catch (err) {
    // Non-blocking — log errors should not crash app
    console.error('Activity log creation failed:', err.message);
  }
};

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

module.exports = { ActivityLog, ACTIVITY_ACTIONS };
