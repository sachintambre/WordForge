# WordForge – Word Board Solver

<p align="center">
  <strong>Build. Explore. Solve.</strong>
</p>

<p align="center">
  An interactive React.js application that discovers valid English words hidden inside custom letter boards.
</p>

<p align="center">
  <a href="https://sachintambre.github.io/WordForge/">Live Demo</a> ·
  <a href="https://github.com/sachintambre/WordForge">GitHub Repository</a>
</p>

---

## About WordForge

**WordForge** is an interactive word puzzle-solving application designed to discover English words from a custom letter grid.

Users can create their own letter boards, choose board dimensions, enter letters, block unavailable cells, and automatically discover valid words using an intelligent dictionary-based search algorithm.

WordForge goes beyond simply finding words. It also highlights the exact path of each discovered word, provides detailed result analytics, and allows users to explore word definitions and vocabulary.

## Features

### Custom Letter Board
- Create customizable boards from 4×4 to 10×10.
- Enter letters manually into individual cells.
- Block and unblock unavailable cells.
- Track board completion progress.

### Intelligent Word Solver
- Finds valid English words using a dictionary-based Trie algorithm.
- Supports eight-direction movement:
  - Horizontal
  - Vertical
  - Diagonal
- Prevents reusing the same cell within a word.
- Avoids blocked cells during word searches.
- Displays the exact letter path for each discovered word.

### Advanced Results Dashboard
- Total number of discovered words.
- Longest and shortest words.
- Average word length.
- Search discovered words.
- Filter words by length.
- Sort results alphabetically or by word length.
- Visual word-length distribution.
- Interactive word selection with board path highlighting.

### Vocabulary Explorer
- Word definitions and parts of speech.
- Phonetic spelling.
- Audio pronunciation when available.
- Example sentences.
- Synonyms and antonyms when available.
- Dictionary source references.

### User Interface
- Professional and responsive interface.
- Light and dark modes.
- Interactive board highlighting.
- Organized dashboard and analytics.

## How It Works

1. Choose the number of rows and columns.
2. Enter letters into the board.
3. Mark unavailable cells as blocked.
4. Click **Find Words**.
5. Explore the discovered words in the results dashboard.
6. Select a word to highlight its exact path.
7. Explore its definition and vocabulary details.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| Trie Data Structure | Efficient dictionary prefix searching |
| DFS / Backtracking | Word traversal algorithm |
| an-array-of-english-words | English word dictionary |
| Free Dictionary API | Word definitions and pronunciation |
| Git & GitHub | Version control |
| GitHub Pages | Application deployment |

## Installation and Setup

### Prerequisites
- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/sachintambre/WordForge.git
```

### Navigate to the Project

```bash
cd WordForge
```

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm start
```

Open the application at:

```text
http://localhost:3000
```

## Live Demo

Try WordForge here:

**https://sachintambre.github.io/WordForge/**

## Project Structure

```text
WordForge/
├── public/
│   ├── favicon.jpg
│   └── index.html
├── src/
│   ├── engine/
│   │   ├── dictionary.js
│   │   ├── dictionaryApi.js
│   │   ├── trie.js
│   │   └── wordSolver.js
│   ├── App.js
│   ├── App.css
│   ├── index.css
│   └── index.js
├── package.json
└── README.md
```

## Deployment

WordForge is hosted using GitHub Pages.

To deploy an updated version:

```bash
npm run deploy
```

## Future Scope

Potential areas for future development include:
- Image-based letter board recognition.
- Additional puzzle formats.
- Enhanced solving and analysis capabilities.

## Author

**Sachin Tambre**

- GitHub: [sachintambre](https://github.com/sachintambre)
- LinkedIn: [Sachin Tambre](https://www.linkedin.com/in/sachin-tambre-309732217/)

---

<p align="center">
  <strong>WordForge – Build · Explore · Solve</strong>
</p>
