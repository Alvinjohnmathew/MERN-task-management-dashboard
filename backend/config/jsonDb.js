const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'mock_db.json');

const getDb = () => {
  if (!fs.existsSync(dbPath)) {
    const initialData = { users: [], tasks: [] };
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return { users: [], tasks: [] };
  }
};

const saveDb = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

const jsonDb = {
  // Users Section
  getUsers: () => getDb().users,
  
  getUserById: (id) => {
    return getDb().users.find(u => u._id === id);
  },
  
  getUserByEmail: (email) => {
    return getDb().users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  
  createUser: async (userData) => {
    const db = getDb();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    const newUser = {
      _id: 'u_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      avatar: userData.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(userData.name)}`,
      createdAt: new Date().toISOString()
    };
    
    db.users.push(newUser);
    saveDb(db);
    return newUser;
  },

  // Tasks Section
  getTasks: () => getDb().tasks,
  
  getTaskById: (id) => {
    return getDb().tasks.find(t => t._id === id);
  },
  
  createTask: (taskData) => {
    const db = getDb();
    const newTask = {
      _id: 't_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      title: taskData.title,
      description: taskData.description || '',
      status: taskData.status || 'todo',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || null,
      tags: taskData.tags || [],
      checklist: taskData.checklist ? taskData.checklist.map(item => ({
        _id: 'c_' + Math.random().toString(36).substr(2, 5),
        text: item.text,
        completed: !!item.completed
      })) : [],
      comments: [],
      activityLog: [
        {
          _id: 'a_' + Math.random().toString(36).substr(2, 5),
          action: 'Task created',
          user: taskData.creator,
          createdAt: new Date().toISOString()
        }
      ],
      creator: taskData.creator,
      assignee: taskData.assignee || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.tasks.push(newTask);
    saveDb(db);
    return newTask;
  },
  
  updateTask: (id, updates) => {
    const db = getDb();
    const index = db.tasks.findIndex(t => t._id === id);
    if (index === -1) return null;
    
    const task = db.tasks[index];
    
    // Track activity log entries
    const logEntries = [];
    if (updates.status && updates.status !== task.status) {
      logEntries.push(`Moved from ${task.status} to ${updates.status}`);
    }
    if (updates.priority && updates.priority !== task.priority) {
      logEntries.push(`Priority changed from ${task.priority} to ${updates.priority}`);
    }
    if (updates.assignee && updates.assignee !== task.assignee) {
      logEntries.push(`Reassigned task`);
    }

    const updatedTask = {
      ...task,
      ...updates,
      checklist: updates.checklist ? updates.checklist.map(item => ({
        _id: item._id || 'c_' + Math.random().toString(36).substr(2, 5),
        text: item.text,
        completed: !!item.completed
      })) : task.checklist,
      comments: updates.comments ? updates.comments.map(c => ({
        _id: c._id || 'm_' + Math.random().toString(36).substr(2, 5),
        text: c.text,
        user: c.user,
        createdAt: c.createdAt || new Date().toISOString()
      })) : task.comments,
      updatedAt: new Date().toISOString()
    };
    
    if (logEntries.length > 0 && updates.updaterId) {
      logEntries.forEach(action => {
        updatedTask.activityLog.push({
          _id: 'a_' + Math.random().toString(36).substr(2, 5),
          action,
          user: updates.updaterId,
          createdAt: new Date().toISOString()
        });
      });
    }
    
    db.tasks[index] = updatedTask;
    saveDb(db);
    return updatedTask;
  },
  
  deleteTask: (id) => {
    const db = getDb();
    const index = db.tasks.findIndex(t => t._id === id);
    if (index === -1) return false;
    db.tasks.splice(index, 1);
    saveDb(db);
    return true;
  }
};

module.exports = jsonDb;
