import express, { Request, Response } from 'express';
import path from 'path';
import { TaskManager } from './taskManager';
import { CreateTaskInput, UpdateTaskInput } from './types';

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize task manager
const manager = new TaskManager('./data');

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize manager before starting server
async function initializeApp() {
  try {
    await manager.initialize();
    console.log('✓ Task Manager initialized');
  } catch (error) {
    console.error('Failed to initialize Task Manager:', error);
    process.exit(1);
  }
}

// ==================== API Routes ====================

/**
 * GET /api/tasks - Get all tasks
 */
app.get('/api/tasks', (req: Request, res: Response) => {
  try {
    const tasks = manager.getAllTasks();
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch tasks' });
  }
});

/**
 * POST /api/tasks - Create a new task
 */
app.post('/api/tasks', async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, dueDate } = req.body as CreateTaskInput;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      res
        .status(400)
        .json({ success: false, error: 'Title is required' });
      return;
    }

    const task = await manager.addTask({ title: title.trim(), description, dueDate });
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: 'Failed to create task' });
  }
});

/**
 * GET /api/tasks/:id - Get a single task
 */
app.get('/api/tasks/:id', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const task = manager.getTaskById(id);

    if (!task) {
      res
        .status(404)
        .json({ success: false, error: 'Task not found' });
      return;
    }

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch task' });
  }
});

/**
 * PUT /api/tasks/:id - Update a task
 */
app.put('/api/tasks/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body as UpdateTaskInput;

    const task = await manager.updateTask(id, updates);

    if (!task) {
      res
        .status(404)
        .json({ success: false, error: 'Task not found' });
      return;
    }

    res.json({ success: true, data: task });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: 'Failed to update task' });
  }
});

/**
 * DELETE /api/tasks/:id - Delete a task
 */
app.delete('/api/tasks/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deleted = await manager.deleteTask(id);

    if (!deleted) {
      res
        .status(404)
        .json({ success: false, error: 'Task not found' });
      return;
    }

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: 'Failed to delete task' });
  }
});

/**
 * GET /api/stats - Get task statistics
 */
app.get('/api/stats', (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      data: {
        total: manager.getTaskCount(),
        completed: manager.getCompletedTasks().length,
        pending: manager.getPendingTasks().length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
});

// ==================== Error Handling ====================

app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// ==================== Start Server ====================

initializeApp().then(() => {
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║      Task Manager Server Started       ║
╠════════════════════════════════════════╣
║  🌐 Server running at:                 ║
║     http://localhost:${PORT}                      ║
║                                        ║
║  📝 Open in browser to start managing ║
║     your tasks!                        ║
╚════════════════════════════════════════╝
    `);
  });
});
