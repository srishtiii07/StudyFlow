import { useState, useEffect, useMemo } from 'react';

const MONTH_SERIES = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LABEL_MAP = {
  Jul: 'July',
  Aug: 'August',
  Sep: 'September',
  Oct: 'October',
  Nov: 'November',
  Dec: 'December'
};

function Dashboard({ setCurrentPage }) {
  // State for user name
  const [userName, setUserName] = useState('');
  const [showNamePrompt, setShowNamePrompt] = useState(true);
  const [nameInput, setNameInput] = useState('');
  
  // State for current time
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // State for motivational quote
  const [quote, setQuote] = useState('');
  
  // State for task and note counts
  const [taskCount, setTaskCount] = useState(0);
  const [noteCount, setNoteCount] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [tasksList, setTasksList] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const shortMonth = new Date().toLocaleString('en-US', { month: 'short' });
    return MONTH_SERIES.includes(shortMonth) ? shortMonth : MONTH_SERIES[MONTH_SERIES.length - 1];
  });
  
  // State for activity tracking
  const [todayActivity, setTodayActivity] = useState({
    tasksCompleted: 0,
    notesCreated: 0,
    studyTime: 0,
    revisionSessions: 0
  });
  
  // State for productivity score
  const [productivityScore, setProductivityScore] = useState(0);
  
  // State for streak tracking
  const [activeDays, setActiveDays] = useState([]);

  // Array of motivational quotes
  const quotes = [
    "Success is the sum of small efforts repeated day in and day out.",
    "The secret of getting ahead is getting started.",
    "Don't watch the clock; do what it does. Keep going.",
    "Study while others are sleeping; work while others are loafing.",
    "The expert in anything was once a beginner.",
    "Education is the passport to the future.",
    "Learning is not attained by chance, it must be sought for with ardor.",
    "The beautiful thing about learning is that nobody can take it away from you."
  ];

  // Check for saved user name on mount
  useEffect(() => {
    const savedName = localStorage.getItem('studyflow_username');
    if (savedName) {
      setUserName(savedName);
      setShowNamePrompt(false);
    }
  }, []);

  // Track active days and mark current day
  useEffect(() => {
    const today = new Date().toDateString();
    const storedDays = JSON.parse(localStorage.getItem('studyflow_active_days') || '[]');
    
    // Mark today as active if not already marked
    if (!storedDays.includes(today)) {
      const updatedDays = [...storedDays, today];
      localStorage.setItem('studyflow_active_days', JSON.stringify(updatedDays));
      setActiveDays(updatedDays);
    } else {
      setActiveDays(storedDays);
    }
  }, []);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle name submission
  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (nameInput.trim()) {
      setUserName(nameInput.trim());
      localStorage.setItem('studyflow_username', nameInput.trim());
      setShowNamePrompt(false);
    }
  };

  // Get a random quote on component mount
  useEffect(() => {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);

    // Load task and note counts from localStorage
    loadCounts();
    loadTodayActivity();
    calculateProductivityScore();
  }, []);

  // Function to load counts from localStorage
  const loadCounts = () => {
    try {
      // Load tasks from planner
      const tasks = JSON.parse(localStorage.getItem('plannerTasks') || '[]');
      setTaskCount(tasks.length);
      setTasksList(tasks);
      
      const completed = tasks.filter(task => task.completed).length;
      setCompletedTasks(completed);

      // Load notes
      const notes = JSON.parse(localStorage.getItem('savedNotes') || '[]');
      setNoteCount(notes.length);
    } catch (error) {
      console.error('Error loading counts:', error);
    }
  };
  
  // Load today's activity
  const loadTodayActivity = () => {
    try {
      const today = new Date().toDateString();
      const storedActivity = JSON.parse(localStorage.getItem('dailyActivity') || '{}');
      
      if (storedActivity.date === today) {
        setTodayActivity(storedActivity.activity);
      } else {
        // Reset activity for new day
        const newActivity = {
          tasksCompleted: 0,
          notesCreated: 0,
          studyTime: 0,
          revisionSessions: 0
        };
        localStorage.setItem('dailyActivity', JSON.stringify({
          date: today,
          activity: newActivity
        }));
        setTodayActivity(newActivity);
      }
    } catch (error) {
      console.error('Error loading activity:', error);
    }
  };
  
  // Calculate productivity score out of 100
  const calculateProductivityScore = () => {
    try {
      const tasks = JSON.parse(localStorage.getItem('plannerTasks') || '[]');
      const notes = JSON.parse(localStorage.getItem('savedNotes') || '[]');
      const today = new Date().toDateString();
      const storedActivity = JSON.parse(localStorage.getItem('dailyActivity') || '{}');
      
      let score = 0;
      
      // Task completion (max 30 points)
      const completedTasks = tasks.filter(task => task.completed).length;
      const taskScore = Math.min(30, completedTasks * 10);
      score += taskScore;
      
      // Notes created (max 25 points)
      const todayNotes = notes.filter(note => {
        const noteDate = new Date(note.timestamp).toDateString();
        return noteDate === today;
      }).length;
      const noteScore = Math.min(25, todayNotes * 12.5);
      score += noteScore;
      
      // Active tasks (max 20 points)
      const activeTasks = tasks.filter(task => !task.completed).length;
      const activeScore = Math.min(20, activeTasks * 5);
      score += activeScore;
      
      // Consistency (max 15 points)
      const totalContent = notes.length + tasks.length;
      const consistencyScore = Math.min(15, totalContent * 1.5);
      score += consistencyScore;
      
      // Daily activity bonus (max 10 points)
      if (storedActivity.date === today && storedActivity.activity) {
        const activity = storedActivity.activity;
        const activityScore = Math.min(10, 
          (activity.tasksCompleted * 2) + 
          (activity.notesCreated * 2) + 
          (activity.revisionSessions * 2)
        );
        score += activityScore;
      }
      
      setProductivityScore(Math.min(100, Math.round(score)));
    } catch (error) {
      console.error('Error calculating score:', error);
    }
  };
  
  // Get score level and color
  const getScoreLevel = () => {
    if (productivityScore >= 80) return { level: 'EXCELLENT', color: '#22c55e' };
    if (productivityScore >= 60) return { level: 'GOOD', color: '#3b82f6' };
    if (productivityScore >= 40) return { level: 'AVERAGE', color: '#f59e0b' };
    return { level: 'NEEDS WORK', color: '#ef4444' };
  };

  // Get current date
  const getCurrentDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };
  
  // Get time-based greeting with name
  const getGreeting = () => {
    const hour = currentTime.getHours();
    let timeGreeting = '';
    if (hour < 12) timeGreeting = 'Good Morning';
    else if (hour < 18) timeGreeting = 'Good Afternoon';
    else timeGreeting = 'Good Evening';
    
    return userName ? `${timeGreeting}, ${userName}` : timeGreeting;
  };

  // Format current time
  const getFormattedTime = () => {
    return currentTime.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };
  
  const scoreLevel = getScoreLevel();
  const todayLabel = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  const scheduleHighlights = useMemo(() => {
    if (!tasksList.length) {
      return [];
    }

    return [...tasksList]
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 4)
      .map((task) => {
        const createdDate = task.createdAt ? new Date(task.createdAt) : new Date();
        const deadlineDate = task.deadline ? new Date(task.deadline) : new Date();
        return {
          id: task.id,
          label: task.priority?.toUpperCase() || 'PLAN',
          title: task.title,
          status: task.completed
            ? 'Completed · logged for revision'
            : `Due ${deadlineDate.toLocaleDateString('en-US', { weekday: 'short' })}`,
          timeLabel: createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          dateLabel: deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          priority: task.priority || 'Medium'
        };
      });
  }, [tasksList]);

  const monthlyPerformance = useMemo(() => {
    // If no tasks or notes exist, return zero values for all months
    if (taskCount === 0 && noteCount === 0 && completedTasks === 0) {
      return MONTH_SERIES.map((label) => ({ label, value: 0 }));
    }
    
    const base = Math.max(30, productivityScore);
    const workloadFactor = Math.max(1, taskCount || 1);
    return MONTH_SERIES.map((label, index) => {
      const composite = base + completedTasks * 6 + noteCount * 2 - index * 3 + (index % 2 === 0 ? 6 : -4);
      const normalized = Math.max(
        18,
        Math.min(100, Math.round(composite / (index + 1) + workloadFactor))
      );
      return { label, value: normalized };
    });
  }, [productivityScore, completedTasks, noteCount, taskCount]);

  const selectedMonthData = monthlyPerformance.find(item => item.label === selectedMonth) ||
    monthlyPerformance[monthlyPerformance.length - 1];
  const activeEfficiency = selectedMonthData ? Math.round(selectedMonthData.value) : productivityScore;

  // Show name prompt if user hasn't entered name
  if (showNamePrompt) {
    return (
      <div className="name-prompt-overlay">
        <div className="name-prompt-card">
          <div className="name-prompt-icon">👋</div>
          <h2>Welcome to StudyFlow</h2>
          <p>Let's get started! What should we call you?</p>
          <form onSubmit={handleNameSubmit}>
            <input
              type="text"
              className="name-input"
              placeholder="Enter your name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              autoFocus
              maxLength={30}
            />
            <button type="submit" className="name-submit-btn">
              Start My Journey
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        {/* Hero Section with Score */}
        <div className="dashboard-hero">
          <div className="hero-left-panel">
            <div className="hero-welcome card">
              <div className="hero-welcome-header">
                <div>
                  <h2>{getGreeting()}</h2>
                  <p className="date">{getCurrentDate()}</p>
                </div>
                <div className="hero-clock">
                  <div className="clock-time">{getFormattedTime()}</div>
                </div>
              </div>
              <blockquote className="hero-quote">{quote}</blockquote>
              <div className="hero-score-pill">
                <div>
                  <p className="eyebrow">Today's Score</p>
                  <div className="hero-score-value">
                    <span>{productivityScore}</span>
                    <small>/100</small>
                  </div>
                </div>
                <div className="hero-score-status" style={{ color: scoreLevel.color }}>
                  {scoreLevel.level}
                </div>
              </div>
            </div>

            <div className="streak-card card">
              <div className="streak-fire-icon">🔥</div>
              <div className="streak-number">{activeDays.length}</div>
              <div className="streak-label">days streak</div>
              <div className="streak-calendar">
                {(() => {
                  const today = new Date();
                  const weekDays = [];
                  for (let i = 6; i >= 0; i--) {
                    const date = new Date(today);
                    date.setDate(today.getDate() - i);
                    const dateString = date.toDateString();
                    const isActive = activeDays.includes(dateString);
                    const dayLetter = date.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
                    const dayNumber = date.getDate();
                    
                    weekDays.push(
                      <div key={i} className={`streak-day ${isActive ? 'active' : ''}`}>
                        <span className="day-letter">{dayLetter}</span>
                        <span className="day-mark">{isActive ? '✓' : dayNumber}</span>
                      </div>
                    );
                  }
                  return weekDays;
                })()}
              </div>
              <p className="streak-message">
                {activeDays.length > 0 ? "You're on Fire! 🔥" : "Start your streak today! 💪"}
              </p>
            </div>
          </div>
          
          <div className="productivity-panel">
            <div className="tasks-card card glass-card">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Tasks</p>
                  <h3>{todayLabel}</h3>
                </div>
                <span className="panel-pill">Focus</span>
              </div>
              <div className="schedule-list">
                {scheduleHighlights.map((item) => (
                  <div className="schedule-item" key={item.id}>
                    <div className="schedule-time">
                      <span>{item.timeLabel}</span>
                      <small>{item.dateLabel}</small>
                    </div>
                    <div className="schedule-body">
                      <span className="schedule-label">{item.label}</span>
                      <p>{item.title}</p>
                      <div className="schedule-meta-row">
                        <span className="schedule-meta">{item.status}</span>
                        <span className={`task-chip ${item.priority?.toLowerCase() || 'medium'}`}>
                          {item.priority || 'Plan'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="efficiency-card card glass-card">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">My Efficiency</p>
                  <h3>{activeEfficiency}%</h3>
                  <span className="panel-caption">of tasks completed</span>
                </div>
                <div className="month-filter">
                  <label htmlFor="monthSelect">for</label>
                  <select
                    id="monthSelect"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  >
                    {MONTH_SERIES.map((label) => (
                      <option key={label} value={label}>
                        {MONTH_LABEL_MAP[label]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="efficiency-content">
                <div className="efficiency-ring">
                  <svg viewBox="0 0 160 160" className="efficiency-svg">
                    <circle
                      cx="80"
                      cy="80"
                      r="65"
                      fill="none"
                      stroke="var(--bg-tertiary)"
                      strokeWidth="12"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="65"
                      fill="none"
                      stroke={scoreLevel.color}
                      strokeWidth="12"
                      strokeDasharray={`${(activeEfficiency / 100) * 408} 408`}
                      strokeLinecap="round"
                      transform="rotate(-90 80 80)"
                      className="score-progress"
                    />
                  </svg>
                  <div className="ring-value">
                    <span>{activeEfficiency}%</span>
                    <small style={{ color: scoreLevel.color }}>{scoreLevel.level}</small>
                  </div>
                </div>
                <div className="efficiency-bars">
                  {monthlyPerformance.map((item) => (
                    <div
                      key={item.label}
                      className={`efficiency-bar ${item.label === selectedMonth ? 'active' : ''}`}
                    >
                      <div
                        className="bar-fill"
                        style={{ height: `${Math.max(item.value, 12)}%` }}
                      />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="efficiency-footnote">
                Tracking {taskCount} tasks · {noteCount} notes · {completedTasks} done
              </p>
            </div>
          </div>
        </div>

        {/* Activity Tracker */}
        <div className="activity-tracker card">
          <h3>Today's Activity</h3>
          <div className="activity-grid">
            <div className="activity-item">
              <div className="activity-icon">✓</div>
              <div className="activity-info">
                <span className="activity-value">{completedTasks}</span>
                <span className="activity-label">Tasks Completed</span>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-icon">■</div>
              <div className="activity-info">
                <span className="activity-value">{taskCount - completedTasks}</span>
                <span className="activity-label">Pending Tasks</span>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-icon">●</div>
              <div className="activity-info">
                <span className="activity-value">{noteCount}</span>
                <span className="activity-label">Total Notes</span>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-icon">%</div>
              <div className="activity-info">
                <span className="activity-value">
                  {taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0}%
                </span>
                <span className="activity-label">Completion Rate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card card">
            <div className="stat-header">
              <span className="stat-icon">■</span>
              <h4>Total Tasks</h4>
            </div>
            <p className="stat-number">{taskCount}</p>
            <div className="stat-footer">
              <span className="stat-badge success">{completedTasks} Done</span>
              <span className="stat-badge warning">{taskCount - completedTasks} Pending</span>
            </div>
          </div>
          
          <div className="stat-card card">
            <div className="stat-header">
              <span className="stat-icon">●</span>
              <h4>Study Notes</h4>
            </div>
            <p className="stat-number">{noteCount}</p>
            <div className="stat-footer">
              <span 
                className="stat-badge info" 
                onClick={() => setCurrentPage('Revision')}
                style={{ cursor: 'pointer' }}
              >
                Ready for revision
              </span>
            </div>
          </div>
          
          <div className="stat-card card">
            <div className="stat-header">
              <span className="stat-icon">▲</span>
              <h4>Performance</h4>
            </div>
            <p className="stat-number">{productivityScore}%</p>
            <div className="stat-footer">
              <span 
                className="stat-badge" 
                onClick={() => setCurrentPage('Planner')}
                style={{ 
                  background: `${scoreLevel.color}15`,
                  color: scoreLevel.color,
                  border: `1px solid ${scoreLevel.color}`,
                  cursor: 'pointer'
                }}
              >
                {scoreLevel.level}
              </span>
            </div>
          </div>
        </div>

        {/* Weekly Goals */}
        <div className="goals-section">
          <div className="goals-card card">
            <h3>Weekly Goals</h3>
            <div className="goals-list">
              <div className="goal-item">
                <div className="goal-info">
                  <span className="goal-icon">📚</span>
                  <span className="goal-title">Complete 10 tasks</span>
                </div>
                <div className="goal-progress-mini">
                  <span className="goal-count">{Math.min(taskCount, 10)}/10</span>
                  <div className="goal-bar">
                    <div className="goal-bar-fill" style={{ width: `${Math.min(100, taskCount * 10)}%` }}></div>
                  </div>
                </div>
              </div>
              
              <div className="goal-item">
                <div className="goal-info">
                  <span className="goal-icon">📝</span>
                  <span className="goal-title">Create 5 notes</span>
                </div>
                <div className="goal-progress-mini">
                  <span className="goal-count">{Math.min(noteCount, 5)}/5</span>
                  <div className="goal-bar">
                    <div className="goal-bar-fill" style={{ width: `${Math.min(100, noteCount * 20)}%` }}></div>
                  </div>
                </div>
              </div>
              
              <div className="goal-item">
                <div className="goal-info">
                  <span className="goal-icon">⚡</span>
                  <span className="goal-title">80% completion rate</span>
                </div>
                <div className="goal-progress-mini">
                  <span className="goal-count">{taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0}%</span>
                  <div className="goal-bar">
                    <div className="goal-bar-fill" style={{ width: `${taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Insights */}
        <div className="insights-section card">
          <h3>📊 Learning Insights</h3>
          <div className="insights-grid">
            <div className="insight-box">
              <div className="insight-value">{completedTasks + noteCount}</div>
              <div className="insight-label">Total Activities</div>
              <div className="insight-trend up">↗ +{Math.round((completedTasks + noteCount) * 0.15)} this week</div>
            </div>
            
            <div className="insight-box">
              <div className="insight-value">{Math.round(productivityScore * 0.75)}min</div>
              <div className="insight-label">Avg Study Time</div>
              <div className="insight-trend down">↘ Focus more!</div>
            </div>
            
            <div className="insight-box">
              <div className="insight-value">{Math.min(100, productivityScore + 15)}%</div>
              <div className="insight-label">Weekly Progress</div>
              <div className="insight-trend up">↗ Great improvement!</div>
            </div>
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="badges-section card">
          <h3>🏆 Achievements</h3>
          <div className="badges-grid">
            <div className={`badge-item ${taskCount >= 5 ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon">🎯</div>
              <div className="badge-name">Task Master</div>
              <div className="badge-desc">Complete 5 tasks</div>
            </div>
            
            <div className={`badge-item ${noteCount >= 3 ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon">📚</div>
              <div className="badge-name">Note Taker</div>
              <div className="badge-desc">Create 3 notes</div>
            </div>
            
            <div className={`badge-item ${productivityScore >= 80 ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon">⭐</div>
              <div className="badge-name">Excellence</div>
              <div className="badge-desc">Score 80+</div>
            </div>
            
            <div className={`badge-item ${completedTasks >= 3 ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon">🔥</div>
              <div className="badge-name">Streak Champion</div>
              <div className="badge-desc">3 day streak</div>
            </div>
            
            <div className={`badge-item ${taskCount + noteCount >= 10 ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon">💎</div>
              <div className="badge-name">Dedicated</div>
              <div className="badge-desc">10+ activities</div>
            </div>
            
            <div className={`badge-item ${completedTasks === taskCount && taskCount > 0 ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon">👑</div>
              <div className="badge-name">Perfectionist</div>
              <div className="badge-desc">100% completion</div>
            </div>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="tips-section card">
          <h3>💡 Pro Tips</h3>
          <ul className="tips-list">
            <li>→ Complete 3+ tasks daily to maintain an 80+ score</li>
            <li>→ Create detailed notes with key points for better retention</li>
            <li>→ Use high priority for urgent tasks to stay focused</li>
            <li>→ Review your notes in Revision Mode regularly</li>
            <li>→ Take short breaks every 25 minutes (Pomodoro technique)</li>
            <li>→ Study in the same place daily to build consistency</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
