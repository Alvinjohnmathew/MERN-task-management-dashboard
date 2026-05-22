const Task = require('../models/Task');
const User = require('../models/User');
const jsonDb = require('../config/jsonDb');

// Helper to populate user details in fallback mode
const populateUserInFallback = (userId) => {
  if (!userId) return null;
  const user = jsonDb.getUserById(userId);
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar
  };
};

// Helper to populate a full task for fallback mode
const populateTaskInFallback = (task) => {
  if (!task) return null;
  return {
    ...task,
    creator: populateUserInFallback(task.creator),
    assignee: populateUserInFallback(task.assignee),
    comments: task.comments.map(c => ({
      ...c,
      user: populateUserInFallback(c.user)
    })),
    activityLog: task.activityLog.map(a => ({
      ...a,
      user: populateUserInFallback(a.user)
    }))
  };
};

// @desc    Get all tasks with filters and search
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const { status, priority, assignee, search, sort } = req.query;

    if (global.isMongoConnected) {
      let query = {};

      // Filter by status
      if (status) query.status = status;

      // Filter by priority
      if (priority) query.priority = priority;

      // Filter by assignee
      if (assignee) {
        if (assignee === 'unassigned') {
          query.assignee = null;
        } else {
          query.assignee = assignee;
        }
      }

      // Search term
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } }
        ];
      }

      let apiQuery = Task.find(query)
        .populate('creator', 'name email avatar')
        .populate('assignee', 'name email avatar');

      // Sorting
      if (sort) {
        if (sort === 'newest') apiQuery = apiQuery.sort({ createdAt: -1 });
        else if (sort === 'oldest') apiQuery = apiQuery.sort({ createdAt: 1 });
        else if (sort === 'dueDateAsc') apiQuery = apiQuery.sort({ dueDate: 1 });
        else if (sort === 'dueDateDesc') apiQuery = apiQuery.sort({ dueDate: -1 });
        else if (sort === 'priorityDesc') {
          // Mongoose can sort by priority but we'll do custom or standard fields
          apiQuery = apiQuery.sort({ priority: 1 }); // alphabetical or we map it
        }
      } else {
        apiQuery = apiQuery.sort({ createdAt: -1 });
      }

      const tasks = await apiQuery;

      // Custom priority sort if requested
      if (sort === 'priorityDesc') {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        tasks.sort((a, b) => (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0));
      }

      res.json({ success: true, count: tasks.length, tasks });
    } else {
      // FALLBACK MOCK DB INTERACTION
      let tasks = jsonDb.getTasks();

      // Filter status
      if (status) tasks = tasks.filter(t => t.status === status);

      // Filter priority
      if (priority) tasks = tasks.filter(t => t.priority === priority);

      // Filter assignee
      if (assignee) {
        if (assignee === 'unassigned') {
          tasks = tasks.filter(t => !t.assignee);
        } else {
          tasks = tasks.filter(t => t.assignee === assignee);
        }
      }

      // Filter search
      if (search) {
        const term = search.toLowerCase();
        tasks = tasks.filter(t => 
          t.title.toLowerCase().includes(term) || 
          t.description.toLowerCase().includes(term) ||
          t.tags.some(tag => tag.toLowerCase().includes(term))
        );
      }

      // Populate mock entities
      let populatedTasks = tasks.map(populateTaskInFallback);

      // Sort
      if (sort === 'oldest') {
        populatedTasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      } else if (sort === 'dueDateAsc') {
        populatedTasks.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
      } else if (sort === 'dueDateDesc') {
        populatedTasks.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(b.dueDate) - new Date(a.dueDate);
        });
      } else if (sort === 'priorityDesc') {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        populatedTasks.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
      } else {
        // Default: newest
        populatedTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      res.json({ success: true, count: populatedTasks.length, tasks: populatedTasks });
    }
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving tasks' });
  }
};

// @desc    Get single task details
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    if (global.isMongoConnected) {
      const task = await Task.findById(req.params.id)
        .populate('creator', 'name email avatar')
        .populate('assignee', 'name email avatar')
        .populate('comments.user', 'name email avatar')
        .populate('activityLog.user', 'name email avatar');

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      res.json({ success: true, task });
    } else {
      const task = jsonDb.getTaskById(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }
      res.json({ success: true, task: populateTaskInFallback(task) });
    }
  } catch (error) {
    console.error('Get task by id error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving task details' });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, tags, checklist, assignee } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Task title is required' });
    }

    if (global.isMongoConnected) {
      const task = await Task.create({
        title,
        description,
        status: status || 'todo',
        priority: priority || 'medium',
        dueDate: dueDate || null,
        tags: tags || [],
        checklist: checklist || [],
        creator: req.user._id,
        assignee: assignee || null,
        activityLog: [
          {
            action: 'Task created',
            user: req.user._id
          }
        ]
      });

      const populatedTask = await Task.findById(task._id)
        .populate('creator', 'name email avatar')
        .populate('assignee', 'name email avatar')
        .populate('activityLog.user', 'name email avatar');

      res.status(201).json({ success: true, task: populatedTask });
    } else {
      const task = jsonDb.createTask({
        title,
        description,
        status,
        priority,
        dueDate,
        tags,
        checklist,
        creator: req.user._id,
        assignee
      });

      res.status(201).json({ success: true, task: populateTaskInFallback(task) });
    }
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ success: false, message: 'Server error creating task' });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, tags, checklist, assignee } = req.body;

    if (global.isMongoConnected) {
      let task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      // Track log activity
      const logEntries = [];
      if (status && status !== task.status) {
        logEntries.push({ action: `Moved status from "${task.status}" to "${status}"`, user: req.user._id });
      }
      if (priority && priority !== task.priority) {
        logEntries.push({ action: `Priority changed from "${task.priority}" to "${priority}"`, user: req.user._id });
      }
      if (assignee !== undefined && String(assignee) !== String(task.assignee)) {
        logEntries.push({ action: assignee ? `Reassigned task` : 'Removed assignee', user: req.user._id });
      }

      // Apply updates
      task.title = title !== undefined ? title : task.title;
      task.description = description !== undefined ? description : task.description;
      task.status = status !== undefined ? status : task.status;
      task.priority = priority !== undefined ? priority : task.priority;
      task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
      task.tags = tags !== undefined ? tags : task.tags;
      task.checklist = checklist !== undefined ? checklist : task.checklist;
      task.assignee = assignee !== undefined ? (assignee || null) : task.assignee;

      // Add to log
      logEntries.forEach(entry => task.activityLog.push(entry));

      await task.save();

      const updatedTask = await Task.findById(task._id)
        .populate('creator', 'name email avatar')
        .populate('assignee', 'name email avatar')
        .populate('comments.user', 'name email avatar')
        .populate('activityLog.user', 'name email avatar');

      res.json({ success: true, task: updatedTask });
    } else {
      const task = jsonDb.getTaskById(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      const updatedTask = jsonDb.updateTask(req.params.id, {
        title,
        description,
        status,
        priority,
        dueDate,
        tags,
        checklist,
        assignee,
        updaterId: req.user._id
      });

      res.json({ success: true, task: populateTaskInFallback(updatedTask) });
    }
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ success: false, message: 'Server error updating task' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    if (global.isMongoConnected) {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      await task.deleteOne();
      res.json({ success: true, message: 'Task removed successfully' });
    } else {
      const deleted = jsonDb.deleteTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }
      res.json({ success: true, message: 'Task removed successfully' });
    }
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting task' });
  }
};

// @desc    Add a comment to task
// @route   POST /api/tasks/:id/comment
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    if (global.isMongoConnected) {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      task.comments.push({ text, user: req.user._id });
      task.activityLog.push({ action: 'Added a comment', user: req.user._id });
      await task.save();

      const updatedTask = await Task.findById(task._id)
        .populate('creator', 'name email avatar')
        .populate('assignee', 'name email avatar')
        .populate('comments.user', 'name email avatar')
        .populate('activityLog.user', 'name email avatar');

      res.json({ success: true, task: updatedTask });
    } else {
      const task = jsonDb.getTaskById(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      const comments = [...task.comments, { text, user: req.user._id, createdAt: new Date().toISOString() }];
      const activityLog = [...task.activityLog, { _id: 'a_' + Math.random().toString(36).substr(2, 5), action: 'Added a comment', user: req.user._id, createdAt: new Date().toISOString() }];

      const updatedTask = jsonDb.updateTask(req.params.id, { comments, activityLog });

      res.json({ success: true, task: populateTaskInFallback(updatedTask) });
    }
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, message: 'Server error writing comment' });
  }
};

// @desc    Get dashboard metrics and trends
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res) => {
  try {
    let tasks = [];
    if (global.isMongoConnected) {
      tasks = await Task.find({}).populate('assignee', 'name email avatar');
    } else {
      tasks = jsonDb.getTasks().map(populateTaskInFallback);
    }

    const total = tasks.length;
    const stats = {
      todo: 0,
      in_progress: 0,
      in_review: 0,
      done: 0
    };
    
    const priority = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0
    };

    let overdue = 0;
    const now = new Date();

    tasks.forEach(t => {
      // Status aggregation
      if (stats[t.status] !== undefined) stats[t.status]++;
      
      // Priority aggregation
      if (priority[t.priority] !== undefined) priority[t.priority]++;

      // Overdue check
      if (t.status !== 'done' && t.dueDate && new Date(t.dueDate) < now) {
        overdue++;
      }
    });

    // Compile recent activities across all tasks
    const allActivities = [];
    tasks.forEach(t => {
      t.activityLog.forEach(log => {
        allActivities.push({
          taskId: t._id,
          taskTitle: t.title,
          action: log.action,
          user: log.user,
          createdAt: log.createdAt
        });
      });
    });

    // Sort activities by newest first, cap at 10
    allActivities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const recentActivity = allActivities.slice(0, 10);

    // Timeline calculation (last 7 days of completed tasks)
    const timeline = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(now.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      // Count tasks completed on this day (approximate via updatedAt)
      const count = tasks.filter(t => {
        if (t.status !== 'done') return false;
        const compDate = new Date(t.updatedAt || t.createdAt);
        return compDate.toDateString() === date.toDateString();
      }).length;

      timeline.push({ day: dateStr, completed: count });
    }

    res.json({
      success: true,
      stats: {
        total,
        todo: stats.todo,
        in_progress: stats.in_progress,
        in_review: stats.in_review,
        done: stats.done,
        overdue,
        priorityDistribution: priority,
        activityTimeline: timeline,
        recentActivity
      }
    });
  } catch (error) {
    console.error('Stats generation error:', error);
    res.status(500).json({ success: false, message: 'Server error compiling statistics' });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  addComment,
  getTaskStats
};
