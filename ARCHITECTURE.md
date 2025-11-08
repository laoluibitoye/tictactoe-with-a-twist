# Power-Up Tic-Tac-Toe - Architecture Document

## Project Overview

A strategic twist on classic Tic-Tac-Toe featuring power-ups that add depth and excitement to gameplay. Players can use special abilities to gain tactical advantages, making each game unique and unpredictable.

**Technology Stack:** Vanilla HTML, CSS, JavaScript  
**Game Modes:** Player vs Player (PvP) and Player vs AI
**Design Theme:** Neomorphism
**Background Color:** Alice Blue (default), with Dark Mode option

---

## New Features

### 1. Landing Page (`index.html` - initial view)
- **Purpose:** Introduce the game, explain rules and power-ups in a fun, engaging way.
- **Elements:**
    - Navigation Menu (with "TicTac" title)
    - Game Title & Tagline
    - "Play Now" button (transitions to game section)
    - Brief explanation of Power-Up Tic-Tac-Toe
    - Visuals/Icons for power-ups
    - Dark Mode Switcher
- **Design:** Neomorphic elements, Alice Blue background.

### 2. Navigation Menu
- **Presence:** On both Landing Page and Game Page.
- **Content:** "TicTac" title, potentially links to "Home" (Landing Page) and "Game" (Game Page).
- **Functionality:** Allows easy switching between the landing page and the game.

### 3. Neomorphism Design
- **Application:** Applied to the entire layout of both the Landing Page and the Game UI.
- **Key Characteristics:**
    - Soft, extruded shapes with subtle shadows and highlights.
    - Monochromatic color scheme with variations in lightness/darkness.
    - Interactive elements (buttons, cells) will have a "pressed" state.
- **Implementation:** Achieved primarily through CSS `box-shadow` and `background-color` properties.

### 4. Dark Mode
- **Functionality:** A toggle switch will allow users to switch between light (Alice Blue) and dark themes.
- **Styling:**
    - Light Mode: Default Alice Blue background, dark text, neomorphic elements with light shadows.
    - Dark Mode: Dark background (e.g., #2c3e50), light text, neomorphic elements with dark shadows.
- **Persistence:** User's preference for dark mode should ideally be saved (e.g., using `localStorage`).

---

## File Structure

```
TicTacToe/
├── index.html          # Main HTML structure (Landing Page + Game Page sections)
├── styles.css          # All styling and animations (including Neomorphism and Dark Mode)
├── game.js             # Complete game logic (including mode switching, dark mode toggle logic)
└── ARCHITECTURE.md     # This document
```

---

## Core Features

### 1. Classic Tic-Tac-Toe Mechanics
- 3x3 game board
- Win conditions: 3 in a row (horizontal, vertical, diagonal)
- Draw detection when board is full
- Turn-based gameplay

### 2. Power-Up System
Each player starts with **5 power-ups** (one of each type):

| Power-Up | Symbol | Description |
|----------|--------|-------------|
| **Block** | 🚫 | Place a neutral blocker on an empty square that neither player can use |
| **Extra Turn** | ⚡ | Take an additional turn immediately after your current turn |
| **Bomb** | 💣 | Clear a 3x3 area (center square + all adjacent squares) |
| **Swap** | 🔄 | Swap positions of two of your own pieces |
| **Shield** | 🛡️ | Protect one of your pieces from being affected by opponent's Bomb |

### 3. Game Modes

#### Player vs Player (PvP)
- Two players alternate turns on the same device
- Each player manages their own power-up inventory
- First to 3-in-a-row wins

#### Player vs AI
- Single player against computer opponent
- AI makes strategic decisions considering:
  - Winning moves (priority 1)
  - Blocking player wins (priority 2)
  - Center and corner positions (priority 3)
  - Power-up usage at critical moments

---

## Data Structures

### Game State Object
```javascript
{
  board: Array(9),           // Board cells: null, 'X', 'O', or 'BLOCK'
  currentPlayer: 'X',         // Current turn: 'X' or 'O'
  gameMode: 'pvp',            // 'pvp' or 'ai'
  gameActive: true,           // Is game in progress?
  winner: null,               // null, 'X', 'O', or 'draw'
  scores: { X: 0, O: 0 },     // Win counts
  shieldedCells: [],          // Array of cell indices with shield protection
  activePowerUp: null,        // Currently selected power-up
  powerUpMode: null           // Active power-up mode for multi-step actions
}
```

### Power-Up Inventory
```javascript
{
  X: {
    block: 1,
    extraTurn: 1,
    bomb: 1,
    swap: 1,
    shield: 1
  },
  O: { /* same structure */ }
}
```

---

## Component Architecture

### 1. HTML Structure (`index.html`)

#### Elements Hierarchy
- **Landing Page Section**
    - Navigation
    - Hero Section (Title, Tagline, Play Now Button)
    - Features/Rules Section (Power-up explanations)
    - Dark Mode Toggle
- **Game Page Section**
    - Navigation
    - Game Container
        - Header (title, game mode selector)
        - Score Display
        - Status Message (current player, game state)
        - Game Board (3x3 grid)
        - Power-Up Panel
            - Player X Power-Ups
            - Player O Power-Ups
        - Control Buttons (New Game, Reset Scores)
        - Instructions Modal

### 2. CSS Styling (`styles.css`)

#### Design Principles
- **Neomorphism:** Soft, extruded shapes with subtle shadows and highlights.
- **Alice Blue Default:** Default background color.
- **Dark Mode:** Toggleable dark theme.
- **Responsive:** Mobile-friendly design (down to 360px width)
- **Animated:** Smooth transitions for all interactions
- **Visual Feedback:** Hover states, active states, disabled states
- **Color Scheme:**
  - Player X: Blue (#4A90E2)
  - Player O: Red (#E24A4A)
  - Neutral: Gray tones
  - Success: Green
  - Warning: Orange

#### Key CSS Features
- Neomorphic styles for containers, buttons, and cells.
- CSS variables for easy theme switching (light/dark mode).
- CSS Grid for board layout
- Flexbox for power-up panels
- CSS animations for:
  - Move placement (scale + fade)
  - Power-up activation (pulse effect)
  - Win celebration (highlight winning line)
  - Bomb explosion (expanding circle)
- Disabled state styling for used power-ups

### 3. Game Logic (`game.js`)

#### Core Modules

##### A. State Management
```javascript
// Initialize game state
initGame()

// Update game state
updateGameState(newState)

// Reset game
resetGame(keepScores)
```

##### B. Board Management
```javascript
// Handle cell click
handleCellClick(cellIndex)

// Place move on board
placeMove(cellIndex, player)

// Check if cell is valid for placement
isValidMove(cellIndex)

// Update board UI
renderBoard()
```

##### C. Win Detection
```javascript
// Check all win conditions
checkWinner()

// Check specific patterns
checkRows()
checkColumns()
checkDiagonals()

// Handle game end
endGame(winner)
```

##### D. Power-Up System
```javascript
// Activate power-up
activatePowerUp(powerUpType, player)

// Execute power-up effect
executePowerUp(powerUpType, targetData)

// Update power-up UI
updatePowerUpDisplay()

// Validate power-up usage
canUsePowerUp(powerUpType, player)
```

##### E. AI Logic
```javascript
// Make AI move
makeAIMove()

// Evaluate board position
evaluatePosition()

// Find best move
findBestMove()

// AI power-up strategy
shouldUseAIPowerUp()
```

---

## Game Flow Diagrams

### Standard Turn Flow
```
Player Turn Start
    ↓
Select Action (Move or Power-Up)
    ↓
┌─────────────┬─────────────┐
│  Make Move  │  Use Power-Up │
└──────┬──────┴──────┬────────┘
       ↓             ↓
  Place Piece   Execute Effect
       ↓             ↓
  Check Winner  Update State
       ↓             ↓
    ┌──────────────┐
    │ Game Over?   │
    └──┬───────┬───┘
       │ No    │ Yes
       ↓       ↓
  Next Turn  Show Winner
```

### Power-Up System Flow
```
Power-Up Button Clicked
    ↓
Is Power-Up Available?
    ├─ Yes → Activate Power-Up Mode
    │         ↓
    │    Update UI (highlight cells)
    │         ↓
    │    Wait for Target Selection
    │         ↓
    │    Execute Power-Up Effect
    │         ↓
    │    Deduct from Inventory
    │         ↓
    │    Continue/End Turn
    │
    └─ No → Show "Not Available" Message
```

---

## Power-Up Implementation Details

### 1. Block (🚫)
**Implementation:**
- Allows player to select any empty cell
- Places a 'BLOCK' marker (neither X nor O)
- Renders as neutral colored cell with 🚫 symbol
- Cell becomes unavailable for both players
- Does not count toward win conditions

**Use Cases:**
- Block opponent's winning move
- Control strategic positions
- Force opponent into disadvantageous plays

### 2. Extra Turn (⚡)
**Implementation:**
- Immediately grants another turn after current turn
- Sets `extraTurnActive` flag
- Does not switch `currentPlayer`
- No target selection needed (instant effect)

**Use Cases:**
- Place two pieces in succession for combo plays
- Quick defensive + offensive moves
- Surprise tactical advantage

### 3. Bomb (💣)
**Implementation:**
- Player selects center cell of 3x3 area
- Clears up to 9 cells (center + 8 adjacent)
- Respects shield protection (skips shielded cells)
- Clears both X and O pieces
- Animate explosion effect (expanding circle)

**Use Cases:**
- Clear opponent's potential win setup
- Reset contested areas
- Create new strategic opportunities
- Break stalemates

### 4. Swap (🔄)
**Implementation:**
- Two-step process:
  1. Select first piece (must be own piece)
  2. Select second piece (must be own piece)
- Exchange positions of the two pieces
- Update visual representation
- Cancel option available between selections

**Use Cases:**
- Reposition to form winning line
- Move pieces to better strategic positions
- Adapt to changing board state

### 5. Shield (🛡️)
**Implementation:**
- Player selects one of their own pieces
- Adds cell index to `shieldedCells` array
- Renders visual shield indicator (border/icon)
- Protects from bomb effects only
- Persists until game end or bomb hits adjacent cell

**Use Cases:**
- Protect critical pieces from bomb
- Secure winning position
- Psychological warfare (opponent wastes bomb)

---

## AI Strategy

### Decision Tree Priority

1. **Immediate Win** (Priority: Critical)
   - Check if AI can win this turn
   - If yes, make winning move

2. **Block Player Win** (Priority: High)
   - Check if player can win next turn
   - Block their winning move
   - Consider using Block power-up if regular move insufficient

3. **Strategic Power-Up Usage** (Priority: Medium)
   - Bomb: When player has 2-in-a-row in multiple places
   - Shield: When AI has 2-in-a-row and vulnerable to bomb
   - Extra Turn: When advantageous combo move available
   - Swap: When can create immediate winning position

4. **Positional Play** (Priority: Medium)
   - Center: Highest value (controls most lines)
   - Corners: Second priority (control diagonals)
   - Edges: Lowest priority

5. **Random Valid Move** (Priority: Low)
   - If no strategic move found
   - Select random empty cell

### AI Power-Up Logic
```javascript
// Pseudo-code for AI decision making
if (canWinInOneMove()) {
    makeWinningMove();
} else if (playerCanWinNextTurn()) {
    blockPlayerWin();
} else if (shouldUsePowerUp()) {
    useMostAdvantageousPowerUp();
} else {
    makeStrategicMove();
}
```

---

## UI/UX Considerations

### Visual Feedback
- **Hover Effects:** Cells highlight when hoverable
- **Active Power-Up:** Selected power-up button glows
- **Valid Targets:** Eligible cells pulse when power-up active
- **Invalid Actions:** Shake animation + error message
- **Winning Line:** Highlight winning cells in gold
- **Animations:** Smooth transitions for all state changes

### Accessibility
- Clear color contrast for pieces
- Text labels for power-ups
- Status messages for screen readers
- Keyboard navigation support (future enhancement)

### Mobile Responsiveness
- Touch-friendly button sizes (min 44x44px)
- Responsive grid that scales with viewport
- Stacked layout on small screens
- Optimized for 360px minimum width

---

## Technical Implementation Notes

### Event Handling
- Delegate events to parent containers where possible
- Debounce rapid clicks to prevent double-actions
- Handle both mouse and touch events

### State Management
- Single source of truth (game state object)
- Pure functions for state updates
- Render UI based on state (unidirectional data flow)

### Performance
- Minimal DOM manipulation
- Use CSS classes for state changes
- Event delegation for board cells

### Error Handling
- Validate all user inputs
- Graceful fallbacks for invalid actions
- Clear error messages for users

---

## Testing Checklist

### Core Game Logic
- [ ] Win detection (all 8 possible lines)
- [ ] Draw detection (full board)
- [ ] Turn switching (PvP mode)
- [ ] Invalid move prevention

### Power-Ups
- [ ] Each power-up works correctly
- [ ] Power-ups depleted after use
- [ ] Multi-step power-ups cancellable
- [ ] Shield blocks bomb correctly
- [ ] Bomb respects shields

### AI Behavior
- [ ] AI makes valid moves
- [ ] AI blocks player wins
- [ ] AI attempts to win
- [ ] AI uses power-ups strategically
- [ ] AI uses power-ups effectively

### Edge Cases
- [ ] Using power-up on already used power-up
- [ ] Bomb on shielded cells
- [ ] Swap with only one piece on board
- [ ] Winning immediately after extra turn
- [ ] AI vs AI (if implemented)

### UI/UX
- [ ] Responsive on mobile devices
- [ ] All animations play smoothly
- [ ] Game mode switching works
- [ ] Score tracking persists
- [ ] Instructions modal displays correctly
- [ ] Landing page displays correctly
- [ ] "Play Now" button transitions to game
- [ ] Navigation menu works
- [ ] Dark mode toggle works and persists
- [ ] Neomorphism styling is consistent

---

## Future Enhancements (Optional)

1. **Additional Power-Ups**
   - Time Freeze: Pause AI's next turn
   - Mirror: Copy opponent's last move
   - Undo: Reverse last move

2. **Difficulty Levels**
   - Easy: Random moves
   - Medium: Basic strategy
   - Hard: Advanced lookahead

3. **Multiplayer Online**
   - WebSocket connection
   - Real-time gameplay
   - Matchmaking system

4. **Customization**
   - Theme selection
   - Custom power-up sets
   - Board size variations (4x4, 5x5)

5. **Achievements & Stats**
   - Win streaks
   - Most used power-up
   - Total games played

---

## Conclusion

This architecture provides a solid foundation for building an engaging Power-Up Tic-Tac-Toe game. The modular structure allows for easy maintenance and future enhancements while keeping the codebase clean and understandable.

The power-up system adds significant strategic depth while remaining accessible to players. The combination of PvP and AI modes ensures replayability and learning opportunities.