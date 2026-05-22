import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';

const Tasks = () => {
  const { token, apiUrl } = useAuth();
  
  // Tasks and filters states
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assignee, setAssignee] = useState('');
  const [sort, setSort] = useState('newest');

  // Users lists for Assignee filter dropdown
  const [usersList, setUsersList] = useState([]);

  // Modal control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Fetch registered users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${apiUrl}/auth/users`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setUsersList(data.users);
        }
      } catch (err) {
        console.error('Failed to load user selection list:', err);
      }
    };
    fetchUsers();
  }, [token]);

  // Fetch tasks with filters
  const fetchFilteredTasks = async () => {
    setLoading(true);
    try {
      // Build query string
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (status) params.append('status', status);
      if (priority) params.append('priority', priority);
      if (assignee) params.append('assignee', assignee);
      if (sort) params.append('sort', sort);

      const res = await fetch(`${apiUrl}/tasks?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error('Failed to retrieve filtered tasks list:', err);
    } finally {
      setLoading(false);
    }
  };

  // Run fetch on filter change
  useEffect(() => {
    fetchFilteredTasks();
  }, [status, priority, assignee, sort, token]);

  // Delay search keyup inputs to throttle API requests (debounce)
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchFilteredTasks();
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // Handle Save (New or Edit)
  const handleSaveTask = async (taskPayload) => {
    try {
      const url = selectedTask ? `${apiUrl}/tasks/${selectedTask._id}` : `${apiUrl}/tasks`;
      const method = selectedTask ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(taskPayload)
      });
      
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setSelectedTask(null);
        fetchFilteredTasks();
      }
    } catch (err) {
      console.error('Error saving task:', err);
    }
  };

  // Handle Delete
  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    try {
      const res = await fetch(`${apiUrl}/tasks/${selectedTask._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setSelectedTask(null);
        fetchFilteredTasks();
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  return (
    <Layout 
      title="All Backlog Tasks" 
      subtitle="Comprehensive overview and structured filters"
      onAddTaskClick={() => {
        setSelectedTask(null);
        setIsModalOpen(true);
      }}
    >
      <div style={{ padding: '30px 40px', display: 'flex', flexDirection: 'column', gap: '24px' }} className="animate-fade-in">
        
        {/* Advanced Filters Panel */}
        <div 
          className="glass-card" 
          style={{ 
            padding: '20px 24px', 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '16px', 
            alignItems: 'center',
            background: 'rgba(16, 25, 44, 0.45)'
          }}
        >
          {/* Search bar */}
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search 
              size={16} 
              style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
            />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field" 
              placeholder="Search title, details, tags..." 
              style={{ width: '100%', paddingLeft: '44px' }}
            />
          </div>

          {/* Status Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status:</span>
            <select 
              value={status} 
              onChange={(e) => setStatus(e.target.value)} 
              className="input-field"
              style={{ padding: '8px 14px', fontSize: '0.85rem' }}
            >
              <option value="">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="done">Completed</option>
            </select>
          </div>

          {/* Priority Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Priority:</span>
            <select 
              value={priority} 
              onChange={(e) => setPriority(e.target.value)} 
              className="input-field"
              style={{ padding: '8px 14px', fontSize: '0.85rem' }}
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {/* Assignee Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Assignee:</span>
            <select 
              value={assignee} 
              onChange={(e) => setAssignee(e.target.value)} 
              className="input-field"
              style={{ padding: '8px 14px', fontSize: '0.85rem', maxWidth: '160px' }}
            >
              <option value="">All Developers</option>
              <option value="unassigned">Unassigned</option>
              {usersList.map(usr => (
                <option key={usr._id} value={usr._id}>{usr.name}</option>
              ))}
            </select>
          </div>

          {/* Sort Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sort by:</span>
            <select 
              value={sort} 
              onChange={(e) => setSort(e.target.value)} 
              className="input-field"
              style={{ padding: '8px 14px', fontSize: '0.85rem' }}
            >
              <option value="newest">Newest Created</option>
              <option value="oldest">Oldest Created</option>
              <option value="dueDateAsc">Due Date (Soonest)</option>
              <option value="dueDateDesc">Due Date (Latest)</option>
              <option value="priorityDesc">Priority (Urgent first)</option>
            </select>
          </div>
        </div>

        {/* Tasks grid view */}
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', color: 'var(--text-muted)' }}>
            Applying filters...
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {tasks.map(task => (
                <TaskCard 
                  key={task._id} 
                  task={task} 
                  onClick={() => {
                    setSelectedTask(task);
                    setIsModalOpen(true);
                  }}
                />
              ))}
            </div>

            {tasks.length === 0 && (
              <div 
                className="glass-card" 
                style={{ 
                  padding: '60px 20px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justify: 'center',
                  color: 'var(--text-muted)',
                  gap: '12px'
                }}
              >
                <SlidersHorizontal size={36} style={{ strokeWidth: 1.5, opacity: 0.6 }} />
                <span style={{ fontSize: '1rem', fontWeight: 500 }}>No matching tasks found</span>
                <span style={{ fontSize: '0.8rem' }}>Try relaxing your search terms or filters panel.</span>
              </div>
            )}
          </>
        )}

      </div>

      {/* Details modal */}
      {isModalOpen && (
        <TaskModal 
          task={selectedTask}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}
    </Layout>
  );
};

export default Tasks;
