import { useState } from 'react';

function Navbar({ currentPage, setCurrentPage, isDarkMode, toggleTheme }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navItems = ['Dashboard', 'Notes', 'Planner', 'Revision', 'ChatBot'];

  const handleNavClick = (item) => {
    setCurrentPage(item);
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      {isMobileMenuOpen && (
        <div 
          className="mobile-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>STUDYFLOW</h1>
        </div>

        <button 
          className="hamburger-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
        </button>

        <ul className={`navbar-menu ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          {navItems.map((item) => (
            <li key={item}>
              <button
                className={`nav-link ${currentPage === item ? 'active' : ''}`}
                onClick={() => handleNavClick(item)}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>

        <div className="theme-toggle">
          <button 
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label="Toggle theme"
          >
            {isDarkMode ? '☼' : '☾'}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
