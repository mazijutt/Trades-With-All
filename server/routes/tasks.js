import express from 'express';
import Task from '../models/Task.js';
import TaskSubmission from '../models/TaskSubmission.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

/* Keep uploaded base64 images reasonably small (client compresses them) */
const MAX_IMAGE_LENGTH = 8 * 1024 * 1024;

function cleanImage(image) {
  if (image === undefined) return undefined;
  if (image === null) return '';

  const value = String(image).trim();

  if (value.length > MAX_IMAGE_LENGTH) {
    const error = new Error('Image is too large. Please upload a smaller image.');
    error.statusCode = 400;
    throw error;
  }

  return value;
}

/*
 * GET ACTIVE TASKS (all logged-in users)
 */
router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ is_active: true }).sort({
      sort_order: 1,
      createdAt: -1,
    });

    res.set('Cache-Control', 'no-store');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/*
 * GET ALL TASKS (admin)
 */
router.get('/admin', protect, adminOnly, async (req, res) => {
  try {
    const tasks = await Task.find({}).sort({
      sort_order: 1,
      createdAt: -1,
    });

    res.set('Cache-Control', 'no-store');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/*
 * CREATE TASK (admin)
 */
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, reward, is_active, sort_order } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const task = await Task.create({
      title: String(title).trim(),
      description: String(description || '').trim(),
      image: cleanImage(req.body.image) || '',
      reward: String(reward || '').trim(),
      is_active: is_active === undefined ? true : Boolean(is_active),
      sort_order: Number(sort_order) || 0,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
});

/*
 * MY SUBMISSIONS (current user)
 */
router.get('/my/submissions', protect, async (req, res) => {
  try {
    const submissions = await TaskSubmission.find({ user_id: req.user._id })
      .sort({ createdAt: -1 })
      .limit(200);

    res.set('Cache-Control', 'no-store');
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/*
 * ALL SUBMISSIONS (admin) - includes task + user details
 */
router.get('/admin/submissions', protect, adminOnly, async (req, res) => {
  try {
    const submissions = await TaskSubmission.find({})
      .populate('task_id', 'title image')
      .populate('user_id', 'full_name email mobile')
      .sort({ createdAt: -1 })
      .limit(1000);

    res.set('Cache-Control', 'no-store');
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/*
 * SUBMIT TASK PROOF (user) - screenshot required
 */
router.post('/:id/submit', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (!task.is_active) {
      return res.status(400).json({ message: 'This task is no longer active' });
    }

    const image = cleanImage(req.body.image);

    if (!image) {
      return res
        .status(400)
        .json({ message: 'Screenshot attach karna zaroori hai' });
    }

    const day = new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    });

    const submission = await TaskSubmission.findOneAndUpdate(
      {
        task_id: task._id,
        user_id: req.user._id,
        day,
      },
      {
        $set: {
          user_name: req.user.full_name || '',
          user_email: req.user.email || '',
          user_mobile: req.user.mobile || '',
          image,
          note: String(req.body.note || '').trim(),
          status: 'pending',
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(201).json({
      message: 'Task submitted. Admin review karega.',
      submission,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
});

/*
 * REVIEW SUBMISSION (admin)
 */
router.put('/submissions/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const submission = await TaskSubmission.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/*
 * UPDATE TASK (admin)
 */
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updates = {};

    if (req.body.title !== undefined) {
      if (!String(req.body.title).trim()) {
        return res.status(400).json({ message: 'Task title is required' });
      }
      updates.title = String(req.body.title).trim();
    }

    if (req.body.description !== undefined) {
      updates.description = String(req.body.description || '').trim();
    }

    const image = cleanImage(req.body.image);
    if (image !== undefined) updates.image = image;

    if (req.body.reward !== undefined) {
      updates.reward = String(req.body.reward || '').trim();
    }

    if (req.body.is_active !== undefined) {
      updates.is_active = Boolean(req.body.is_active);
    }

    if (req.body.sort_order !== undefined) {
      updates.sort_order = Number(req.body.sort_order) || 0;
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
});

/*
 * DELETE TASK (admin)
 */
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await TaskSubmission.deleteMany({ task_id: task._id });

    res.json({ message: 'Task deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
