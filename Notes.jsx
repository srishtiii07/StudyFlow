import { useState, useEffect } from 'react';

function Notes() {
  // State for original notes input
  const [originalNotes, setOriginalNotes] = useState('');
  
  // State for generated key points
  const [keyPoints, setKeyPoints] = useState([]);
  
  // State to track if key points have been generated
  const [isGenerated, setIsGenerated] = useState(false);

  // State for saved notes list
  const [savedNotes, setSavedNotes] = useState([]);

  // Load saved notes on component mount
  useEffect(() => {
    loadSavedNotes();
  }, []);

  // Function to load saved notes from localStorage
  const loadSavedNotes = () => {
    try {
      const notes = JSON.parse(localStorage.getItem('savedNotes') || '[]');
      setSavedNotes(notes);
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  // Function to generate key points from notes using word frequency and sentence selection
  const generateKeyPoints = () => {
    if (!originalNotes.trim()) {
      alert('Please enter some notes first!');
      return;
    }

    // Split notes into sentences
    const sentences = originalNotes
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    // If there are only a few sentences, use them as key points
    if (sentences.length <= 5) {
      setKeyPoints(sentences);
      setIsGenerated(true);
      return;
    }

    // Extract important keywords (words longer than 4 characters)
    const words = originalNotes.toLowerCase().match(/\b\w{5,}\b/g) || [];
    
    // Calculate word frequency
    const wordFrequency = {};
    words.forEach(word => {
      wordFrequency[word] = (wordFrequency[word] || 0) + 1;
    });

    // Score sentences based on important word frequency
    const scoredSentences = sentences.map(sentence => {
      const sentenceWords = sentence.toLowerCase().match(/\b\w{5,}\b/g) || [];
      const score = sentenceWords.reduce((sum, word) => {
        return sum + (wordFrequency[word] || 0);
      }, 0);
      return { sentence, score };
    });

    // Sort by score and take top 5 sentences
    const topSentences = scoredSentences
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.sentence);

    setKeyPoints(topSentences);
    setIsGenerated(true);
  };

  // Function to save notes to localStorage
  const saveNotes = () => {
    if (!originalNotes.trim() || keyPoints.length === 0) {
      alert('Please generate key points first!');
      return;
    }

    const noteEntry = {
      id: Date.now(),
      title: originalNotes.substring(0, 50) + '...',
      original: originalNotes,
      keyPoints: keyPoints,
      timestamp: new Date().toISOString()
    };

    const updatedNotes = [...savedNotes, noteEntry];
    setSavedNotes(updatedNotes);
    localStorage.setItem('savedNotes', JSON.stringify(updatedNotes));
    
    // Reset form
    setOriginalNotes('');
    setKeyPoints([]);
    setIsGenerated(false);
    
    alert('Notes saved successfully!');
  };

  // Function to delete a saved note
  const deleteNote = (id) => {
    const updatedNotes = savedNotes.filter(note => note.id !== id);
    setSavedNotes(updatedNotes);
    localStorage.setItem('savedNotes', JSON.stringify(updatedNotes));
  };

  return (
    <div className="notes">
      <div className="notes-container">
        <h2>Notes Manager</h2>
        <p className="subtitle">Paste your notes and generate key points automatically</p>

        {/* Input Section */}
        <div className="notes-input-section card">
          <h3>Enter Your Notes</h3>
          <textarea
            className="notes-textarea"
            placeholder="Paste or type your study notes here... (The more you write, the better the key points extraction will work)"
            value={originalNotes}
            onChange={(e) => setOriginalNotes(e.target.value)}
            rows="10"
          />
          
          <div className="notes-actions">
            <button 
              className="btn btn-primary"
              onClick={generateKeyPoints}
            >
              Generate Key Points
            </button>
            {isGenerated && (
              <button 
                className="btn btn-success"
                onClick={saveNotes}
              >
                Save Notes
              </button>
            )}
          </div>
        </div>

        {/* Generated Key Points Section */}
        {isGenerated && (
          <div className="key-points-section card">
            <h3>Generated Key Points</h3>
            <ul className="key-points-list">
              {keyPoints.map((point, index) => (
                <li key={index} className="key-point-item">
                  <span className="bullet">•</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Saved Notes Section */}
        {savedNotes.length > 0 && (
          <div className="saved-notes-section">
            <h3>Saved Notes ({savedNotes.length})</h3>
            <div className="saved-notes-grid">
              {savedNotes.map((note) => (
                <div key={note.id} className="saved-note-card card">
                  <div className="saved-note-header">
                    <h4>{note.title}</h4>
                    <button 
                      className="btn-delete"
                      onClick={() => deleteNote(note.id)}
                      aria-label="Delete note"
                    >
                      ×
                    </button>
                  </div>
                  <p className="note-timestamp">
                    {new Date(note.timestamp).toLocaleDateString()}
                  </p>
                  <div className="note-key-points">
                    <strong>Key Points:</strong>
                    <ul>
                      {note.keyPoints.slice(0, 3).map((point, idx) => (
                        <li key={idx}>{point.substring(0, 60)}...</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Notes;
