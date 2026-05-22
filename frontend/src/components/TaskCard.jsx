import React from 'react';
import { Calendar, CheckSquare, MessageSquare, AlertCircle } from 'lucide-react';

const TaskCard = ({ task, onClick, onDragStart }) => {
  const { title, description, status, priority, dueDate, tags = [], checklist = [], comments = [], assignee } = task;

  // Checklist statistics
  const totalSubtasks = checklist.length;
  const completedSubtasks = checklist.filter(item => item.completed).length;
  const checklistPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Format Due Date
  const formatDueDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Check if task is overdue
  const isOverdue = () => {
    if (!dueDate || status === 'done') return false;
    return new Date(dueDate) < new Date();
  };

  // Get Priority CSS Badge Class
  const getPriorityBadgeClass = (prio) => {
    switch (prio) {
      case 'low': return 'badge badge-low';
      case 'high': return 'badge badge-high';
      case 'urgent': return 'badge badge-urgent';
      default: return 'badge badge-medium';
    }
  };

  const handleDragStartInternal = (e) => {
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStart) {
      onDragStart(task._id);
    }
  };

  return (
    <div 
      className="task-card glass-card animate-fade-in"
      draggable
      onDragStart={handleDragStartInternal}
      onClick={onClick}
    >
      <div className="task-card-header">
        <div className="task-card-tags">
          {tags.slice(0, 2).map((tag, idx) => (
            <span key={idx} className="task-tag">{tag}</span>
          ))}
        </div>
        <span className={getPriorityBadgeClass(priority)}>{priority}</span>
      </div>

      <h4 className="task-card-title">{title}</h4>
      
      {description && <p className="task-card-description">{description}</p>}

      {/* Progress Bar for Checklists */}
      {totalSubtasks > 0 && (
        <div className="task-progress-container">
          <div className="task-progress-header">
            <span>Checklist</span>
            <span>{completedSubtasks}/{totalSubtasks} ({checklistPercent}%)</span>
          </div>
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${checklistPercent}%` }}
            />
          </div>
        </div>
      )}

      <div className="task-card-footer">
        <div style={{ display: 'flex', gap: '12px' }}>
          {dueDate && (
            <div className={`task-due-date ${isOverdue() ? 'urgent-alert' : ''}`}>
              {isOverdue() ? <AlertCircle size={14} /> : <Calendar size={14} />}
              <span>{formatDueDate(dueDate)}</span>
            </div>
          )}
          
          {comments.length > 0 && (
            <div className="task-due-date">
              <MessageSquare size={14} />
              <span>{comments.length}</span>
            </div>
          )}
        </div>

        {/* Assignee Avatar */}
        {assignee ? (
          <img 
            src={assignee.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${assignee.name}`} 
            alt={assignee.name} 
            className="user-avatar"
            style={{ width: '26px', height: '26px', border: '1px solid var(--primary)' }}
            title={`Assigned to ${assignee.name}`}
          />
        ) : (
          <div 
            className="user-avatar"
            style={{ 
              width: '26px', 
              height: '26px', 
              border: '1px dashed var(--text-muted)', 
              display: 'flex', 
              alignItems: 'center', 
              justify: 'center',
              fontSize: '0.65rem',
              color: 'var(--text-muted)',
              borderRadius: '50%'
            }}
            title="Unassigned"
          >
            -
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
