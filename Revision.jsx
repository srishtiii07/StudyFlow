import { useState, useEffect, useRef } from 'react';

function Revision() {
  // State for saved notes
  const [savedNotes, setSavedNotes] = useState([]);
  
  // State for currently selected note
  const [selectedNote, setSelectedNote] = useState(null);
  
  // State for focus mode
  const [isFocusMode, setIsFocusMode] = useState(false);
  
  // Timer states
  const [timerDuration, setTimerDuration] = useState(25); // minutes
  const [timeRemaining, setTimeRemaining] = useState(25 * 60); // seconds
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState('focus'); // 'focus' or 'break'
  const timerRef = useRef(null);

  // Load saved notes on component mount
  useEffect(() => {
    loadNotes();
  }, []);
  
  // Timer effect
  useEffect(() => {
    if (isTimerRunning && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerRunning, timeRemaining]);
  
  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Function to load notes from localStorage
  const loadNotes = () => {
    try {
      const notes = JSON.parse(localStorage.getItem('savedNotes') || '[]');
      setSavedNotes(notes);
      
      // Auto-select first note if available
      if (notes.length > 0 && !selectedNote) {
        setSelectedNote(notes[0]);
      }
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  // Function to toggle focus mode
  const toggleFocusMode = () => {
    setIsFocusMode(!isFocusMode);
  };

  // Function to select a note for revision
  const selectNote = (note) => {
    setSelectedNote(note);
  };
  
  // Timer functions
  const startTimer = () => {
    setIsTimerRunning(true);
  };
  
  const pauseTimer = () => {
    setIsTimerRunning(false);
  };
  
  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeRemaining(timerDuration * 60);
  };
  
  const handleTimerComplete = () => {
    setIsTimerRunning(false);
    
    // Play notification sound (browser notification)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('StudyFlow Timer', {
        body: timerMode === 'focus' ? 'Focus session complete! Time for a break.' : 'Break over! Ready for another session?',
        icon: '⏱️'
      });
    }
    
    // Switch mode
    if (timerMode === 'focus') {
      setTimerMode('break');
      setTimerDuration(5);
      setTimeRemaining(5 * 60);
    } else {
      setTimerMode('focus');
      setTimerDuration(25);
      setTimeRemaining(25 * 60);
    }
  };
  
  const setPresetTimer = (minutes) => {
    setTimerDuration(minutes);
    setTimeRemaining(minutes * 60);
    setIsTimerRunning(false);
  };
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const getTimerProgress = () => {
    return ((timerDuration * 60 - timeRemaining) / (timerDuration * 60)) * 100;
  };

  return (
    <div className={`revision ${isFocusMode ? 'focus-mode' : ''}`}>
      <div className="revision-container">
        {/* Header */}
        {!isFocusMode && (
          <div className="revision-header">
            <h2>Revision Mode</h2>
            <p className="subtitle">Review your key points in a distraction-free environment</p>
          </div>
        )}

        {/* Timer and Focus Mode Controls */}
        <div className="timer-section card">
          <div className="timer-display">
            <div className="timer-circle">
              <svg viewBox="0 0 200 200" className="timer-svg">
                <circle
                  cx="100"
                  cy="100"
                  r="85"
                  fill="none"
                  stroke="var(--bg-tertiary)"
                  strokeWidth="8"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="85"
                  fill="none"
                  stroke={timerMode === 'focus' ? 'var(--accent-primary)' : 'var(--accent-success)'}
                  strokeWidth="8"
                  strokeDasharray={`${getTimerProgress() * 5.34} 534`}
                  strokeLinecap="round"
                  transform="rotate(-90 100 100)"
                  className="timer-progress"
                />
              </svg>
              <div className="timer-time">
                <div className="timer-value">{formatTime(timeRemaining)}</div>
                <div className="timer-label">{timerMode === 'focus' ? 'FOCUS TIME' : 'BREAK TIME'}</div>
              </div>
            </div>
          </div>
          
          <div className="timer-controls">
            <div className="timer-presets">
              <button 
                className={`preset-btn ${timerDuration === 15 ? 'active' : ''}`}
                onClick={() => setPresetTimer(15)}
              >
                15m
              </button>
              <button 
                className={`preset-btn ${timerDuration === 25 ? 'active' : ''}`}
                onClick={() => setPresetTimer(25)}
              >
                25m
              </button>
              <button 
                className={`preset-btn ${timerDuration === 45 ? 'active' : ''}`}
                onClick={() => setPresetTimer(45)}
              >
                45m
              </button>
              <button 
                className={`preset-btn ${timerDuration === 60 ? 'active' : ''}`}
                onClick={() => setPresetTimer(60)}
              >
                60m
              </button>
            </div>
            
            <div className="timer-actions">
              {!isTimerRunning ? (
                <button className="btn btn-primary" onClick={startTimer}>
                  Start Timer
                </button>
              ) : (
                <button className="btn btn-secondary" onClick={pauseTimer}>
                  Pause Timer
                </button>
              )}
              <button className="btn btn-secondary" onClick={resetTimer}>
                Reset
              </button>
              <button 
                className={`btn ${isFocusMode ? 'btn-secondary' : 'btn-primary'}`}
                onClick={toggleFocusMode}
              >
                {isFocusMode ? 'Exit Focus' : 'Focus Mode'}
              </button>
            </div>
          </div>
        </div>

        {savedNotes.length === 0 ? (
          // Empty State
          <div className="empty-state card">
            <h3>No Notes Available</h3>
            <p>You haven't saved any notes yet. Go to the Notes section to create and save your study notes!</p>
          </div>
        ) : (
          <div className="revision-content">
            {/* Notes Selector - Hidden in Focus Mode */}
            {!isFocusMode && (
              <div className="notes-selector card">
                <h3>Select a Note to Review</h3>
                <div className="notes-list">
                  {savedNotes.map((note) => (
                    <button
                      key={note.id}
                      className={`note-selector-item ${selectedNote?.id === note.id ? 'active' : ''}`}
                      onClick={() => selectNote(note)}
                    >
                      <div className="note-selector-title">{note.title}</div>
                      <div className="note-selector-date">
                        {new Date(note.timestamp).toLocaleDateString()}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Note Display */}
            {selectedNote && (
              <div className="revision-display card">
                {!isFocusMode && (
                  <div className="revision-note-header">
                    <h3>{selectedNote.title}</h3>
                    <p className="revision-note-date">
                      Created: {new Date(selectedNote.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {/* Key Points Display */}
                <div className="revision-key-points">
                  {isFocusMode && (
                    <h2 className="focus-title">Key Points</h2>
                  )}
                  {!isFocusMode && <h4>Key Points to Remember:</h4>}
                  
                  <ul className="revision-points-list">
                    {selectedNote.keyPoints.map((point, index) => (
                      <li key={index} className="revision-point">
                        <span className="point-number">{index + 1}</span>
                        <span className="point-text">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Navigation in Focus Mode */}
                {isFocusMode && savedNotes.length > 1 && (
                  <div className="focus-navigation">
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        const currentIndex = savedNotes.findIndex(n => n.id === selectedNote.id);
                        const prevIndex = currentIndex > 0 ? currentIndex - 1 : savedNotes.length - 1;
                        setSelectedNote(savedNotes[prevIndex]);
                      }}
                    >
                      ← Previous
                    </button>
                    <span className="focus-counter">
                      {savedNotes.findIndex(n => n.id === selectedNote.id) + 1} / {savedNotes.length}
                    </span>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        const currentIndex = savedNotes.findIndex(n => n.id === selectedNote.id);
                        const nextIndex = currentIndex < savedNotes.length - 1 ? currentIndex + 1 : 0;
                        setSelectedNote(savedNotes[nextIndex]);
                      }}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Study Tips - Only shown in normal mode */}
        {!isFocusMode && savedNotes.length > 0 && (
          <div className="revision-tips card">
            <h4>Revision Tips</h4>
            <ul>
              <li>Read each key point carefully and try to recall the full context</li>
              <li>Use the timer to maintain focused study sessions</li>
              <li>Review your notes regularly for better retention</li>
              <li>Test yourself by trying to explain each point without looking</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default Revision;
