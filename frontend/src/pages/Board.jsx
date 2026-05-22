import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const Board = () => {
  const { token, apiUrl } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${apiUrl}/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error('Failed to load board tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  // Handle Drag & Drop Drop action
  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const taskToMove = tasks.find(t => t._id === taskId);
    if (!taskToMove || taskToMove.status === targetStatus) return;

    // 1. Optimistic Update (Super slick, zero-lag UI transition)
    const originalTasks = [...tasks];
    const updatedTasks = tasks.map(t => {
      if (t._id === taskId) {
        return { ...t, status: targetStatus };
      }
      return t;
    });
    setTasks(updatedTasks);

    try {
      const res = await fetch(`${apiUrl}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: targetStatus })
      });
      const data = await res.json();
      if (!data.success) {
        // Rollback if server rejects
        setTasks(originalTasks);
      } else {
        // Synchronize full comments and activity histories returned by server
        setTasks(prev => prev.map(t => t._id === taskId ? data.task : t));
      }
    } catch (err) {
      console.error('Failed to update task status via drag & drop:', err);
      setTasks(originalTasks); // Rollback
    }
  };

  // Handle Save Task (New or Edit)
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
        fetchTasks();
      }
    } catch (err) {
      console.error('Error saving task:', err);
    }
  };

  // Handle Delete Task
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
        fetchTasks();
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  // Column definitions
  const columns = [
    { id: 'todo', title: 'To Do', className: 'todo' },
    { id: 'in_progress', title: 'In Progress', className: 'in_progress' },
    { id: 'in_review', title: 'In Review', className: 'in_review' },
    { id: 'done', title: 'Completed', className: 'done' }
  ];

  return (
    <Layout 
      title="Kanban Sprint Board" 
      subtitle="Drag and drop cards to update status progression"
      onAddTaskClick={() => {
        setSelectedTask(null);
        setIsModalOpen(true);
      }}
    >
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)' }}>
          Loading Board view...
        </div>
      ) : (
        <div className="board-container">
          {columns.map(col => {
            const columnTasks = tasks.filter(t => t.status === col.id);
            return (
              <div 
                key={col.id} 
                className="board-column animate-fade-in"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <div className="column-header">
                  <div className="column-title-box">
                    <div className={`column-bullet ${col.className}`} />
                    <h3 className="column-title">{col.title}</h3>
                  </div>
                  <span className="column-count">{columnTasks.length}</span>
                </div>

                <div className="cards-container">
                  {columnTasks.map(task => (
                    <TaskCard 
                      key={task._id} 
                      task={task} 
                      onClick={() => {
                        setSelectedTask(task);
                        setIsModalOpen(true);
                      }} 
                    />
                  ))}
                  {columnTasks.length === 0 && (
                    <div 
                      style={{ 
                        border: '1px dashed rgba(255, 255, 255, 0.03)', 
                        borderRadius: 'var(--border-radius-sm)', 
                        height: '100px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justify: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '0.8rem',
                        textAlign: 'center',
                        padding: '10px'
                      }}
                    >
                      Drop cards here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Dialog */}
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

export default Board;
