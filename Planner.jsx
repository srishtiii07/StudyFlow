import { useState, useEffect } from 'react';

function Planner() {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const savedTasks = localStorage.getItem('plannerTasks');
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        console.error('Error loading tasks:', e);
        setTasks([]);
      }
    }
  }, []);

  const addTask = (e) => {
    e.preventDefault();
    
    if (!taskTitle.trim()) {
      alert('Please enter a task title!');
      return;
    }

    if (!taskDeadline) {
      alert('Please select a deadline!');
      return;
    }

    const newTask = {
      id: Date.now(),
      title: taskTitle,
      deadline: taskDeadline,
      priority: taskPriority,
      completed: false,
      createdAt: new Date().toISOString()
    };

    const updatedTasks = [...tasks, newTask];
    localStorage.setItem('plannerTasks', JSON.stringify(updatedTasks));
    setTasks(updatedTasks);
    
    setTaskTitle('');
    setTaskDeadline('');
    setTaskPriority('Medium');
  };

  const toggleTaskCompletion = (id) => {
    const updatedTasks = tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    localStorage.setItem('plannerTasks', JSON.stringify(updatedTasks));
    setTasks(updatedTasks);
  };

  const deleteTask = (id) => {
    const updatedTasks = tasks.filter(task => task.id !== id);
    localStorage.setItem('plannerTasks', JSON.stringify(updatedTasks));
    setTasks(updatedTasks);
  };

  const calculateProgress = () => {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter(task => task.completed).length;
    return Math.round((completedTasks / tasks.length) * 100);
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => 
    new Date(a.deadline) - new Date(b.deadline)
  );

  return (
    <div className="planner">
      <div className="planner-container">
        <h2>Study Planner</h2>
        <p className="subtitle">Organize your tasks and track your progress</p>

        {/* Progress Bar */}
        {tasks.length > 0 && (
          <div className="progress-section card">
            <div className="progress-header">
              <h3>Overall Progress</h3>
              <span className="progress-percentage">{calculateProgress()}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${calculateProgress()}%` }}
              ></div>
            </div>
            <p className="progress-text">
              {tasks.filter(t => t.completed).length} of {tasks.length} tasks completed
            </p>
          </div>
        )}

        {/* Add Task Form */}
        <div className="add-task-section card">
          <h3>Add New Task</h3>
          <form onSubmit={addTask} className="task-form">
            <div className="form-group">
              <label htmlFor="taskTitle">Task Title</label>
              <input
                type="text"
                id="taskTitle"
                className="form-input"
                placeholder="e.g., Study Chapter 5 - Physics"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="taskDeadline">Deadline</label>
                <input
                  type="date"
                  id="taskDeadline"
                  className="form-input"
                  value={taskDeadline}
                  onChange={(e) => setTaskDeadline(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="form-group">
                <label htmlFor="taskPriority">Priority</label>
                <select
                  id="taskPriority"
                  className="form-input"
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              Add Task
            </button>
          </form>
        </div>

        {/* Tasks List */}
        <div className="tasks-section">
          <h3>Your Tasks ({tasks.length})</h3>
          
          {tasks.length === 0 ? (
            <div className="empty-state card">
              <p>No tasks yet. Add your first task to get started!</p>
            </div>
          ) : (
            <div className="tasks-list">
              {sortedTasks.map((task) => (
                <div 
                  key={task.id} 
                  className={`task-card card ${task.completed ? 'completed' : ''}`}
                >
                  <div className="task-content">
                    <div className="task-checkbox">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTaskCompletion(task.id)}
                        id={`task-${task.id}`}
                      />
                      <label htmlFor={`task-${task.id}`}></label>
                    </div>
                    
                    <div className="task-details">
                      <h4 className={task.completed ? 'strikethrough' : ''}>
                        {task.title}
                      </h4>
                      <div className="task-meta">
                        <span className="task-deadline">
                          {new Date(task.deadline).toLocaleDateString()}
                        </span>
                        <span className={`task-priority ${getPriorityClass(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button 
                    className="task-delete"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Planner;
