import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import solveBoard from "./engine/wordSolver";
import fetchWordDetails from "./engine/dictionaryApi";

function App() {
  const [rows, setRows] = useState(5);
  const [cols, setCols] = useState(5);
  const [board, setBoard] = useState(
    Array.from({ length: 25 }, () => ({
      letter: "",
      blocked: false,
    })),
  );
  const [mode, setMode] = useState("letter");
  const [darkMode, setDarkMode] = useState(false);
  const [notice, setNotice] = useState("");
  const [results, setResults] = useState([]);
  const [selectedWord, setSelectedWord] = useState(null);
  const [hasSolved, setHasSolved] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [lengthFilter, setLengthFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("longest");
  const [wordDetails, setWordDetails] = useState(null);
  const [definitionLoading, setDefinitionLoading] = useState(false);
  const [definitionError, setDefinitionError] = useState("");

  useEffect(() => {
    if (!selectedWord) {
      setWordDetails(null);
      setDefinitionError("");
      setDefinitionLoading(false);
      return;
    }

    const controller = new AbortController();

    setWordDetails(null);
    setDefinitionError("");
    setDefinitionLoading(true);

    fetchWordDetails(selectedWord, controller.signal)
      .then((data) => {
        setWordDetails(data);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setDefinitionError(error.message || "Unable to load word details.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDefinitionLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedWord]);

  const createBoard = (newRows, newCols) => {
    setRows(newRows);
    setCols(newCols);
    setBoard(
      Array.from({ length: newRows * newCols }, () => ({
        letter: "",
        blocked: false,
      })),
    );
    resetResults();
    setNotice("New board created successfully.");
  };

  const resetResults = () => {
    setResults([]);
    setSelectedWord(null);
    setHasSolved(false);
    setSearchQuery("");
    setLengthFilter("all");
    setSortOrder("longest");
  };

  const updateCell = (index, value) => {
    const letter = value
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(-1);

    setBoard((previousBoard) =>
      previousBoard.map((cell, cellIndex) =>
        cellIndex === index ? { letter, blocked: false } : cell,
      ),
    );

    resetResults();
    setNotice("");
  };

  const toggleBlocked = (index) => {
    setBoard((previousBoard) =>
      previousBoard.map((cell, cellIndex) =>
        cellIndex === index ? { letter: "", blocked: !cell.blocked } : cell,
      ),
    );

    resetResults();
    setNotice("");
  };

  const handleCellClick = (index) => {
    if (mode === "block") {
      toggleBlocked(index);
    }
  };

  const clearBoard = () => {
    setBoard(
      Array.from({ length: rows * cols }, () => ({
        letter: "",
        blocked: false,
      })),
    );
    resetResults();
    setNotice("Board cleared.");
  };

  const handleSolve = () => {
    const incomplete = board.some((cell) => !cell.blocked && !cell.letter);

    if (incomplete) {
      setNotice("Please fill every cell or mark it as blocked before solving.");
      resetResults();
      return;
    }

    try {
      const foundWords = solveBoard(board, rows, cols);

      setResults(foundWords);
      setSelectedWord(foundWords.length > 0 ? foundWords[0].word : null);
      setHasSolved(true);
      setSearchQuery("");
      setLengthFilter("all");
      setSortOrder("longest");

      setNotice(
        foundWords.length > 0
          ? `Successfully found ${foundWords.length} unique words!`
          : "No valid words were found. Try a different board.",
      );
    } catch (error) {
      setNotice("Something went wrong while solving the board.");
      resetResults();
    }
  };

  const filledCells = board.filter(
    (cell) => cell.letter && !cell.blocked,
  ).length;

  const blockedCells = board.filter((cell) => cell.blocked).length;

  const totalCells = rows * cols;
  const progress = Math.round(
    ((filledCells + blockedCells) / totalCells) * 100,
  );

  const wordLengths = useMemo(
    () =>
      [...new Set(results.map((result) => result.word.length))].sort(
        (a, b) => a - b,
      ),
    [results],
  );

  const filteredResults = useMemo(() => {
    let filtered = results.filter((result) =>
      result.word.toLowerCase().includes(searchQuery.toLowerCase().trim()),
    );

    if (lengthFilter !== "all") {
      filtered = filtered.filter(
        (result) => result.word.length === Number(lengthFilter),
      );
    }

    return [...filtered].sort((a, b) => {
      if (sortOrder === "longest") {
        return b.word.length - a.word.length || a.word.localeCompare(b.word);
      }

      if (sortOrder === "shortest") {
        return a.word.length - b.word.length || a.word.localeCompare(b.word);
      }

      if (sortOrder === "az") {
        return a.word.localeCompare(b.word);
      }

      return b.word.localeCompare(a.word);
    });
  }, [results, searchQuery, lengthFilter, sortOrder]);

  const selectedResult = results.find((result) => result.word === selectedWord);

  const highlightedCells = selectedResult
    ? selectedResult.path.map((position) => position.row * cols + position.col)
    : [];

  const isHighlighted = (index) => highlightedCells.includes(index);

  const totalWordLength = results.reduce(
    (total, result) => total + result.word.length,
    0,
  );

  const averageLength = results.length
    ? (totalWordLength / results.length).toFixed(1)
    : "0";

  const longestWord = results.length
    ? Math.max(...results.map((result) => result.word.length))
    : 0;

  const shortestWord = results.length
    ? Math.min(...results.map((result) => result.word.length))
    : 0;

  const lengthDistribution = wordLengths.map((length) => ({
    length,
    count: results.filter((result) => result.word.length === length).length,
  }));

  const maximumDistribution = Math.max(
    1,
    ...lengthDistribution.map((item) => item.count),
  );

  const clearFilters = () => {
    setSearchQuery("");
    setLengthFilter("all");
    setSortOrder("longest");
    setSelectedWord(results[0]?.word || null);
  };

  const selectedEntry = wordDetails?.[0];

  const phonetic =
    selectedEntry?.phonetic ||
    selectedEntry?.phonetics?.find((item) => item.text)?.text;

  const audioUrl = selectedEntry?.phonetics?.find((item) => item.audio)?.audio;

  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">W</div>
          <div>
            <h1>WordForge</h1>
            <span>Word Board Solver</span>
          </div>
        </div>
        <button
          className="theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
          type="button"
        >
          {darkMode ? "☀ Light Mode" : "☾ Dark Mode"}
        </button>
      </header>

      <main className="main-container">
        <section className="welcome-section">
          <div>
            <span className="eyebrow">WORD PUZZLE WORKSPACE</span>
            <h2>Build your board. Find your words.</h2>
            <p>
              Enter your letters, block unavailable cells, and discover every
              valid word hidden in your puzzle.
            </p>
          </div>
        </section>

        <div className="workspace">
          <section className="editor-panel">
            <div className="panel-heading">
              <div>
                <span className="section-label">PUZZLE EDITOR</span>
                <h3>Letter Board</h3>
              </div>
              <button
                className="clear-button"
                onClick={clearBoard}
                type="button"
              >
                Clear Board
              </button>
            </div>

            <div className="board-settings">
              <div className="dimension-control">
                <label htmlFor="board-rows">Rows</label>
                <select
                  id="board-rows"
                  value={rows}
                  onChange={(event) =>
                    createBoard(Number(event.target.value), cols)
                  }
                >
                  {Array.from({ length: 7 }, (_, index) => index + 4).map(
                    (number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="dimension-control">
                <label htmlFor="board-cols">Columns</label>
                <select
                  id="board-cols"
                  value={cols}
                  onChange={(event) =>
                    createBoard(rows, Number(event.target.value))
                  }
                >
                  {Array.from({ length: 7 }, (_, index) => index + 4).map(
                    (number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="board-size">
                <span>BOARD SIZE</span>
                <strong>
                  {rows} × {cols}
                </strong>
              </div>
            </div>

            <div className="mode-controls">
              <button
                type="button"
                className={`mode-button ${mode === "letter" ? "active" : ""}`}
                onClick={() => setMode("letter")}
              >
                <span>⌨</span>
                Enter Letters
              </button>
              <button
                type="button"
                className={`mode-button ${mode === "block" ? "active" : ""}`}
                onClick={() => setMode("block")}
              >
                <span>▧</span>
                Block Cells
              </button>
            </div>

            <div className="mode-description">
              {mode === "letter"
                ? "Select a cell and type a letter."
                : "Click cells to block or unblock them."}
            </div>

            <div
              className="board-wrapper"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              }}
            >
              {board.map((cell, index) => (
                <div
                  key={index}
                  className={`board-cell ${
                    cell.blocked ? "blocked-cell" : ""
                  } ${isHighlighted(index) ? "highlighted-cell" : ""}`}
                  onClick={() => handleCellClick(index)}
                >
                  {cell.blocked ? (
                    <span className="blocked-symbol">×</span>
                  ) : (
                    <input
                      type="text"
                      value={cell.letter}
                      maxLength={1}
                      placeholder="·"
                      aria-label={`Row ${Math.floor(index / cols) + 1}, Column ${
                        (index % cols) + 1
                      }`}
                      readOnly={mode === "block"}
                      onChange={(event) =>
                        updateCell(index, event.target.value)
                      }
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="board-legend">
              <span>
                <i className="legend-letter"></i>
                Letter cell
              </span>
              <span>
                <i className="legend-blocked"></i>
                Blocked cell
              </span>
              <span>
                <i className="legend-highlight"></i>
                Selected path
              </span>
            </div>

            <div className="board-progress">
              <div className="progress-heading">
                <span>Board completion</span>
                <strong>{progress}%</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <button
              className="solve-button"
              onClick={handleSolve}
              type="button"
            >
              Find Words <span>→</span>
            </button>

            {notice && (
              <div className="notice-message" role="status">
                {notice}
              </div>
            )}
          </section>

          <aside className="settings-panel">
            <div className="sidebar-card">
              <span className="section-label">BOARD OVERVIEW</span>
              <h3>Your Puzzle</h3>
              <div className="stat-grid">
                <div className="stat-item">
                  <span>Dimensions</span>
                  <strong>
                    {rows} × {cols}
                  </strong>
                </div>
                <div className="stat-item">
                  <span>Total Cells</span>
                  <strong>{totalCells}</strong>
                </div>
                <div className="stat-item">
                  <span>Letters Added</span>
                  <strong>{filledCells}</strong>
                </div>
                <div className="stat-item">
                  <span>Blocked Cells</span>
                  <strong>{blockedCells}</strong>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <span className="section-label">SOLVING RULES</span>
              <h3>How it works</h3>
              <ul className="rules-list">
                <li>Words are formed using adjacent letters.</li>
                <li>Horizontal, vertical and diagonal movement is allowed.</li>
                <li>A cell cannot be reused in the same word.</li>
                <li>Black cells cannot be traversed.</li>
                <li>Only valid English words are accepted.</li>
              </ul>
            </div>

            <div className="sidebar-card tip-card">
              <span className="section-label">QUICK TIP</span>
              <h3>Explore your results</h3>
              <p>
                Select any discovered word to see its exact path on the board.
              </p>
            </div>
          </aside>
        </div>

        {hasSolved && (
          <section className="advanced-dashboard">
            <div className="dashboard-heading">
              <div>
                <span className="section-label">ANALYSIS CENTER</span>
                <h2>Advanced Results Dashboard</h2>
                <p>Explore and analyze the words discovered in your puzzle.</p>
              </div>
              <div className="dashboard-status">
                <span className="status-dot"></span>
                Analysis complete
              </div>
            </div>

            <div className="dashboard-stats">
              <div className="dashboard-stat">
                <span className="dashboard-stat-icon">⌕</span>
                <span className="dashboard-stat-label">Total Words</span>
                <strong>{results.length}</strong>
                <small>Unique dictionary matches</small>
              </div>
              <div className="dashboard-stat">
                <span className="dashboard-stat-icon">↗</span>
                <span className="dashboard-stat-label">Longest Word</span>
                <strong>{longestWord} letters</strong>
                <small>
                  {results[0]?.word.toUpperCase() || "No words found"}
                </small>
              </div>
              <div className="dashboard-stat">
                <span className="dashboard-stat-icon">↘</span>
                <span className="dashboard-stat-label">Shortest Word</span>
                <strong>{shortestWord} letters</strong>
                <small>
                  {results.length
                    ? results
                        .find((result) => result.word.length === shortestWord)
                        ?.word.toUpperCase()
                    : "No words found"}
                </small>
              </div>
              <div className="dashboard-stat">
                <span className="dashboard-stat-icon">∑</span>
                <span className="dashboard-stat-label">Average Length</span>
                <strong>{averageLength}</strong>
                <small>Letters per word</small>
              </div>
            </div>

            <div className="dashboard-content">
              <section className="results-main-card">
                <div className="results-heading">
                  <div>
                    <span className="section-label">WORD COLLECTION</span>
                    <h3>Discovered Words</h3>
                  </div>
                  <span className="result-count">
                    {filteredResults.length} of {results.length}
                  </span>
                </div>

                <div className="results-filters">
                  <div className="result-search">
                    <span>⌕</span>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => {
                        setSearchQuery(event.target.value);
                        setSelectedWord(null);
                      }}
                      placeholder="Search for a word..."
                      aria-label="Search discovered words"
                    />
                  </div>

                  <div className="filter-controls">
                    <select
                      value={lengthFilter}
                      onChange={(event) => {
                        setLengthFilter(event.target.value);
                        setSelectedWord(null);
                      }}
                      aria-label="Filter by word length"
                    >
                      <option value="all">All lengths</option>
                      {wordLengths.map((length) => (
                        <option key={length} value={length}>
                          {length} letters
                        </option>
                      ))}
                    </select>

                    <select
                      value={sortOrder}
                      onChange={(event) => setSortOrder(event.target.value)}
                      aria-label="Sort word results"
                    >
                      <option value="longest">Longest first</option>
                      <option value="shortest">Shortest first</option>
                      <option value="az">A to Z</option>
                      <option value="za">Z to A</option>
                    </select>

                    <button
                      type="button"
                      className="reset-filters-button"
                      onClick={clearFilters}
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="results-instruction">
                  Select a word to highlight its path and explore its meaning.
                </div>

                {filteredResults.length > 0 ? (
                  <div className="advanced-word-grid">
                    {filteredResults.map((result, index) => (
                      <button
                        key={result.word}
                        type="button"
                        className={`advanced-word-card ${
                          selectedWord === result.word ? "selected" : ""
                        }`}
                        onClick={() => setSelectedWord(result.word)}
                      >
                        <span className="word-card-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="word-card-content">
                          <strong>{result.word.toUpperCase()}</strong>
                          <small>{result.word.length} letters</small>
                        </span>
                        <span className="word-card-arrow">→</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <span>⌕</span>
                    <h4>No matching words</h4>
                    <p>Try another search term or reset your filters.</p>
                    <button type="button" onClick={clearFilters}>
                      Show all words
                    </button>
                  </div>
                )}
              </section>

              <aside className="dashboard-side">
                <div className="distribution-card">
                  <span className="section-label">WORD ANALYTICS</span>
                  <h3>Length Distribution</h3>
                  <p>Number of words by letter count.</p>

                  {lengthDistribution.length > 0 ? (
                    <div className="distribution-list">
                      {lengthDistribution.map((item) => (
                        <button
                          type="button"
                          key={item.length}
                          className={`distribution-item ${
                            Number(lengthFilter) === item.length ? "active" : ""
                          }`}
                          onClick={() => {
                            setLengthFilter(String(item.length));
                            setSelectedWord(null);
                          }}
                        >
                          <span className="distribution-label">
                            {item.length} letters
                          </span>
                          <span className="distribution-track">
                            <span
                              className="distribution-fill"
                              style={{
                                width: `${
                                  (item.count / maximumDistribution) * 100
                                }%`,
                              }}
                            ></span>
                          </span>
                          <strong>{item.count}</strong>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="distribution-empty">
                      No word-length data available.
                    </p>
                  )}

                  <button
                    type="button"
                    className="distribution-reset"
                    onClick={() => setLengthFilter("all")}
                  >
                    View all lengths
                  </button>
                </div>

                <div className="selected-word-card">
                  <span className="section-label">SELECTED WORD</span>

                  {selectedResult ? (
                    <>
                      <h3>{selectedResult.word.toUpperCase()}</h3>
                      <div className="selected-word-details">
                        <div>
                          <span>Length</span>
                          <strong>{selectedResult.word.length} letters</strong>
                        </div>
                        <div>
                          <span>Path cells</span>
                          <strong>{selectedResult.path.length}</strong>
                        </div>
                      </div>
                      <p>
                        Its letter path is highlighted on your puzzle board.
                      </p>
                    </>
                  ) : (
                    <p>Select a word from the results to inspect its path.</p>
                  )}
                </div>

                <div className="vocabulary-card">
                  <div className="vocabulary-heading">
                    <span className="section-label">VOCABULARY EXPLORER</span>
                    <h3>Word Definition</h3>
                  </div>

                  {!selectedWord ? (
                    <p className="vocabulary-message">
                      Select a discovered word to explore its meaning.
                    </p>
                  ) : definitionLoading ? (
                    <div className="vocabulary-loading">
                      <span className="vocabulary-spinner"></span>
                      <p>Loading definition...</p>
                    </div>
                  ) : definitionError ? (
                    <div className="vocabulary-error">
                      <p>{definitionError}</p>
                      <button
                        type="button"
                        onClick={() => {
                          const word = selectedWord;
                          setSelectedWord(null);
                          window.setTimeout(() => setSelectedWord(word), 0);
                        }}
                      >
                        Try again
                      </button>
                    </div>
                  ) : selectedEntry ? (
                    <div className="vocabulary-details">
                      <div className="vocabulary-word-title">
                        <h4>{selectedEntry.word}</h4>
                        {phonetic && <span>{phonetic}</span>}
                      </div>

                      {audioUrl && (
                        <audio
                          className="vocabulary-audio"
                          controls
                          src={audioUrl}
                        >
                          Your browser does not support audio playback.
                        </audio>
                      )}

                      {selectedEntry.meanings?.map((meaning, index) => (
                        <div
                          className="vocabulary-meaning"
                          key={`${meaning.partOfSpeech}-${index}`}
                        >
                          <span className="part-of-speech">
                            {meaning.partOfSpeech}
                          </span>

                          {meaning.definitions
                            ?.slice(0, 3)
                            .map((definition, definitionIndex) => (
                              <div
                                className="vocabulary-definition"
                                key={definitionIndex}
                              >
                                <p>{definition.definition}</p>

                                {definition.example && (
                                  <blockquote>
                                    "{definition.example}"
                                  </blockquote>
                                )}
                              </div>
                            ))}

                          {meaning.synonyms?.length > 0 && (
                            <div className="vocabulary-related">
                              <strong>Synonyms:</strong>{" "}
                              {meaning.synonyms.slice(0, 8).join(", ")}
                            </div>
                          )}

                          {meaning.antonyms?.length > 0 && (
                            <div className="vocabulary-related">
                              <strong>Antonyms:</strong>{" "}
                              {meaning.antonyms.slice(0, 8).join(", ")}
                            </div>
                          )}
                        </div>
                      ))}

                      {selectedEntry.sourceUrls?.[0] && (
                        <a
                          className="vocabulary-source"
                          href={selectedEntry.sourceUrls[0]}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View dictionary source
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="vocabulary-message">
                      Select a word to view its definition.
                    </p>
                  )}
                </div>
              </aside>
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <span>WordForge</span>
        <span>Build · Explore · Solve</span>
      </footer>
    </div>
  );
}

export default App;
