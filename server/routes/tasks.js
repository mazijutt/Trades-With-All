import express from 'express';
import Task from '../models/Task.js';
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

    res.json({ message: 'Task deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
