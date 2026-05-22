import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  Calendar, 
  User, 
  Plus, 
  Trash2, 
  CheckSquare, 
  MessageSquare,
  Activity,
  Tag
} from 'lucide-react';

const TaskModal = ({ task, onClose, onSave, onDelete }) => {
  const { token, user: currentUser, apiUrl } = useAuth();
  
  // Form States
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState(task?.status || 'todo');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
  const [assigneeId, setAssigneeId] = useState(task?.assignee?._id || task?.assignee || '');
  const [tags, setTags] = useState(task?.tags || []);
  const [tagInput, setTagInput] = useState('');
  
  // Checklist State
  const [checklist, setChecklist] = useState(task?.checklist || []);
  const [subtaskInput, setSubtaskInput] = useState('');

  // Comments State
  const [comments, setComments] = useState(task?.comments || []);
  const [commentInput, setCommentInput] = useState('');

  // Dropdown Assignee Users State
  const [usersList, setUsersList] = useState([]);

  // Mode state: 'view' or 'edit'. If it's a new task, we are in 'edit'.
  const isNewTask = !task;
  const [isEditing, setIsEditing] = useState(isNewTask);

  // Fetch users for Assignee dropdown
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
        console.error('Failed to fetch assignee users list:', err);
      }
    };
    fetchUsers();
  }, [token]);

  // Handle Tag addition
  const handleAddTag = (e) => {
    e.preventDefault();
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  // Handle Tag deletion
  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  // Handle Checklist Item Toggle
  const handleToggleChecklist = (idx) => {
    const updated = [...checklist];
    updated[idx].completed = !updated[idx].completed;
    setChecklist(updated);
  };

  // Handle Checklist Addition
  const handleAddChecklist = (e) => {
    e.preventDefault();
    if (subtaskInput.trim()) {
      setChecklist([...checklist, { text: subtaskInput.trim(), completed: false }]);
      setSubtaskInput('');
    }
  };

  // Handle Checklist Deletion
  const handleRemoveChecklist = (idx) => {
    setChecklist(checklist.filter((_, i) => i !== idx));
  };

  // Handle Comment Submission
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentInput.trim() || isNewTask) return;

    try {
      const res = await fetch(`${apiUrl}/tasks/${task._id}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: commentInput.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setComments(data.task.comments);
        setCommentInput('');
        if (onSave) onSave(data.task); // Notify parent layout of comment log changes
      }
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
  };

  // Handle Main Save Submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      dueDate: dueDate || null,
      tags,
      checklist,
      assignee: assigneeId || null
    };

    onSave(payload);
  };

  // Formatter for activities dates
  const formatTimeAgo = (dateStr) => {
    const diff = new Date() - new Date(dateStr);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
        
        {/* Header bar */}
        <div className="modal-header">
          <h2 className="modal-title">
            {isNewTask ? 'Create New Task' : (isEditing ? 'Edit Task Details' : 'Task Overview')}
          </h2>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* View Mode Title Header */}
          {!isEditing ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <span className={`badge badge-${priority}`}>{priority}</span>
                <span 
                  style={{ 
                    fontSize: '0.8rem', 
                    padding: '3px 8px', 
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: `var(--status-${status.replace('_', '')})`,
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}
                >
                  {status.replace('_', ' ')}
                </span>
              </div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '8px' }}>{title}</h1>
              {description ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.02)' }}>{description}</p>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.9rem' }}>No task description provided.</p>
              )}
            </div>
          ) : (
            <>
              {/* Edit Mode Fields */}
              <div className="form-group">
                <label className="form-label">Task Title *</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  className="input-field" 
                  placeholder="What needs to be done?"
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  className="input-field" 
                  rows="3" 
                  placeholder="Provide details about the requirements..."
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="in_review">In Review</option>
                    <option value="done">Completed</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-field">
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent Priority</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input 
                    type="date" 
                    value={dueDate} 
                    onChange={(e) => setDueDate(e.target.value)} 
                    className="input-field" 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Assignee</label>
                  <select 
                    value={assigneeId} 
                    onChange={(e) => setAssigneeId(e.target.value)} 
                    className="input-field"
                  >
                    <option value="">Unassigned</option>
                    {usersList.map((usr) => (
                      <option key={usr._id} value={usr._id}>{usr.name} ({usr.email})</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Tags List */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Tag size={14} />
              <span>Labels / Tags</span>
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: isEditing ? '8px' : '0' }}>
              {tags.map((tag, idx) => (
                <span 
                  key={idx} 
                  className="task-tag"
                  style={{ padding: '4px 10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {tag}
                  {isEditing && (
                    <button type="button" onClick={() => handleRemoveTag(tag)} style={{ cursor: 'pointer', opacity: 0.7 }}>
                      <X size={12} />
                    </button>
                  )}
                </span>
              ))}
              {tags.length === 0 && !isEditing && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No tags assigned</span>
              )}
            </div>
            {isEditing && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  className="input-field" 
                  placeholder="Add a tag..."
                  style={{ padding: '8px 12px', flex: 1 }}
                />
                <button type="button" onClick={handleAddTag} className="btn btn-secondary" style={{ padding: '8px 12px' }}>
                  <Plus size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Checklist Area */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckSquare size={14} />
              <span>Subtask Checklist</span>
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: isEditing ? '8px' : '0' }}>
              {checklist.map((item, idx) => (
                <div key={idx} className="checklist-item">
                  <div 
                    className={`checklist-checkbox ${item.completed ? 'checked' : ''}`}
                    onClick={() => handleToggleChecklist(idx)}
                  >
                    {item.completed && <X size={12} style={{ color: '#fff' }} />}
                  </div>
                  <span className={`checklist-text ${item.completed ? 'completed' : ''}`}>
                    {item.text}
                  </span>
                  {isEditing && (
                    <button type="button" onClick={() => handleRemoveChecklist(idx)} style={{ color: 'var(--text-muted)', cursor: 'pointer' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              {checklist.length === 0 && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No checklist items created</span>
              )}
            </div>
            {isEditing && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  value={subtaskInput}
                  onChange={(e) => setSubtaskInput(e.target.value)}
                  className="input-field" 
                  placeholder="Add subtask requirement..."
                  style={{ padding: '8px 12px', flex: 1 }}
                />
                <button type="button" onClick={handleAddChecklist} className="btn btn-secondary" style={{ padding: '8px 12px' }}>
                  <Plus size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Display Meta details in view mode */}
          {!isEditing && (
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={16} />
                <span>Due Date: <strong>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={16} />
                <span>Assignee: <strong>{task.assignee?.name || 'Unassigned'}</strong></span>
              </div>
            </div>
          )}

          {/* Comments Feed (Only for existing tasks) */}
          {!isNewTask && (
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <MessageSquare size={16} />
                <span>Comments ({comments.length})</span>
              </h3>
              
              <div className="comments-section">
                <div className="comment-input-box">
                  <input 
                    type="text" 
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="input-field"
                    placeholder="Write a message..."
                    style={{ flex: 1 }}
                  />
                  <button type="button" onClick={handleAddComment} className="btn btn-primary" style={{ padding: '10px 16px' }}>
                    Post
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
                  {comments.map((comment, idx) => (
                    <div key={idx} className="comment-card">
                      <img 
                        src={comment.user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${comment.user?.name || 'User'}`} 
                        alt="User" 
                        className="user-avatar"
                        style={{ width: '30px', height: '30px' }}
                      />
                      <div className="comment-body">
                        <div className="comment-header">
                          <span className="comment-user">{comment.user?.name || 'Developer'}</span>
                          <span className="comment-date">{formatTimeAgo(comment.createdAt)}</span>
                        </div>
                        <p className="comment-text">{comment.text}</p>
                      </div>
                    </div>
                  ))}
                  {comments.length === 0 && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: '10px 0' }}>No comments posted yet</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Activity Logs (Only for existing tasks) */}
          {!isNewTask && (
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <Activity size={16} />
                <span>Task History</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '120px', overflowY: 'auto', paddingRight: '4px' }}>
                {(task.activityLog || []).map((log, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', justify: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', padding: '4px 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
                      <span>{log.action}</span>
                    </div>
                    <span>{formatTimeAgo(log.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Action Footer Button Tray */}
          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '20px', display: 'flex', justify: 'space-between', gap: '12px' }}>
            {!isNewTask && (
              <button 
                type="button" 
                onClick={onDelete} 
                className="btn btn-danger"
                style={{ padding: '10px 14px' }}
              >
                <Trash2 size={16} />
              </button>
            )}

            <div style={{ display: 'flex', gap: '12px', marginLeft: 'auto' }}>
              {!isEditing ? (
                <button 
                  type="button" 
                  onClick={() => setIsEditing(true)} 
                  className="btn btn-secondary"
                >
                  Edit Task
                </button>
              ) : (
                <>
                  {!isNewTask && (
                    <button 
                      type="button" 
                      onClick={() => setIsEditing(false)} 
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                  )}
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                  >
                    {isNewTask ? 'Create Task' : 'Save Changes'}
                  </button>
                </>
              )}
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default TaskModal;
