import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');

  // Load tasks from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Add new task
  const addTask = () => {
    if (inputValue.trim() !== '') {
      const newTask = {
        id: Date.now(),
        text: inputValue,
        completed: false,
        priority: priority,
        createdAt: new Date().toLocaleString('en-US'),
        dueDate: dueDate,
        dueTime: dueTime
      };
      setTasks([newTask, ...tasks]);
      setInputValue('');
      setPriority('medium');
      setDueDate('');
      setDueTime('');
    }
  };

  // Toggle task completion
  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { 
        ...task, 
        completed: !task.completed,
        completedAt: !task.completed ? new Date().toLocaleString('en-US') : null
      } : task
    ));
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  // Start editing task
  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  // Save edited task
  const saveEdit = (id) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, text: editText } : task
    ));
    setEditingId(null);
    setEditText('');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  // Clear all completed tasks
  const clearCompleted = () => {
    setTasks(tasks.filter(task => !task.completed));
  };

  // Check if task is overdue
  const isOverdue = (task) => {
    if (!task.dueDate || task.completed) return false;
    
    const now = new Date();
    const dueDateTime = new Date(task.dueDate + (task.dueTime ? 'T' + task.dueTime : ''));
    
    return dueDateTime < now;
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const activeTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter(t => isOverdue(t)).length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="app-container">
      <div className="task-manager">
        {/* Header */}
        <div className="header">
          <h1>Task Manager</h1>
          <p className="subtitle">Organize Your Tasks Efficiently</p>
        </div>

        {/* Statistics */}
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-number">{totalTasks}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card active">
            <div className="stat-number">{activeTasks}</div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-card completed">
            <div className="stat-number">{completedTasks}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card overdue">
            <div className="stat-number">{overdueTasks}</div>
            <div className="stat-label">Overdue</div>
          </div>
        </div>

        {/* Progress Bar */}
        {totalTasks > 0 && (
          <div className="progress-bar-container">
            <div 
              className="progress-bar" 
              style={{ width: `${completionPercentage}%` }}
            >
              <span className="progress-text">{completionPercentage}%</span>
            </div>
          </div>
        )}

        {/* Input Section */}
        <div className="input-section">
          <div className="input-wrapper">
            <input 
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              placeholder="Add a new task..."
              className="task-input"
            />
          </div>
          
          <div className="input-options">
            <select 
              value={priority} 
              onChange={(e) => setPriority(e.target.value)}
              className="priority-select"
            >
              <option value="low">🟢 Low Priority</option>
              <option value="medium">🟡 Medium Priority</option>
              <option value="high">🔴 High Priority</option>
            </select>
            
            <input 
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="date-input"
            />
            
            <input 
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="time-input"
            />
            
            <button onClick={addTask} className="add-button">
              ➕ Add Task
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-section">
          <button 
            className={filter === 'all' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('all')}
          >
            All ({totalTasks})
          </button>
          <button 
            className={filter === 'active' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('active')}
          >
            Active ({activeTasks})
          </button>
          <button 
            className={filter === 'completed' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('completed')}
          >
            Completed ({completedTasks})
          </button>
          {completedTasks > 0 && (
            <button 
              className="clear-btn"
              onClick={clearCompleted}
            >
              🗑️ Clear Completed
            </button>
          )}
        </div>

        {/* Tasks List */}
        <div className="tasks-container">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <p>No Tasks Found</p>
              <p className="empty-subtitle">Add a new task to get started</p>
            </div>
          ) : (
            <ul className="task-list">
              {filteredTasks.map((task) => (
                <li 
                  key={task.id} 
                  className={`task-item ${task.completed ? 'completed' : ''} ${isOverdue(task) ? 'overdue' : ''} priority-${task.priority}`}
                >
                  <div className="task-content">
                    <input 
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="task-checkbox"
                    />
                    
                    {editingId === task.id ? (
                      <input 
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && saveEdit(task.id)}
                        className="edit-input"
                        autoFocus
                      />
                    ) : (
                      <div className="task-details">
                        <span className="task-text">{task.text}</span>
                        <div className="task-meta">
                          <span className="priority-badge">
                            {task.priority === 'high' ? '🔴 High' : 
                             task.priority === 'medium' ? '🟡 Medium' : '🟢 Low'}
                          </span>
                          
                          {task.dueDate && (
                            <span className={`due-date ${isOverdue(task) ? 'overdue-text' : ''}`}>
                              📅 Due: {task.dueDate} {task.dueTime && `at ${task.dueTime}`}
                            </span>
                          )}
                          
                          <span className="task-time">
                            ⏰ Created: {task.createdAt}
                          </span>
                          
                          {task.completed && task.completedAt && (
                            <span className="completed-time">
                              ✅ Completed: {task.completedAt}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="task-actions">
                    {editingId === task.id ? (
                      <>
                        <button 
                          onClick={() => saveEdit(task.id)}
                          className="action-btn save-btn"
                          title="Save"
                        >
                          ✓
                        </button>
                        <button 
                          onClick={cancelEdit}
                          className="action-btn cancel-btn"
                          title="Cancel"
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          onClick={() => startEdit(task)}
                          className="action-btn edit-btn"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className="action-btn delete-btn"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;