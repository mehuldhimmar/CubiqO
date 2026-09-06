# Block Puzzle Game – Functional Requirements & User Stories

## 1. Product Overview

### Product Type
Offline-first casual puzzle game.

### Primary Platform
Android initially, with the architecture supporting iOS.

### Technology
- React Native CLI
- TypeScript

### Core Objective
The player receives three block shapes, places them on an 8×8 board, clears completed rows or columns, earns points, and continues playing until none of the available blocks can be placed.

---

# 2. MVP Scope

The first version shall include:

- Game Board
- Block Generation
- Block Drag and Drop
- Placement Validation
- Row and Column Clearing
- Scoring
- Combo System
- Game Over Detection
- High Score
- Local Game Save
- Resume Game
- Sound and Haptic Settings
- Offline Support

The first version shall **not require a backend**.

---

# 3. Functional Requirements

## FR-001: Application Launch

### Requirement
When the user opens the application:

1. The application shall initialize required local data.
2. The application shall check for a previously saved unfinished game.
3. If a valid unfinished game exists, the user shall be able to continue it.
4. If no game exists, the user shall be able to start a new game.

---

## FR-002: Home Screen

The application shall provide a Home Screen containing:

- Play / New Game
- Continue Game, when a saved game exists
- Best Score
- Settings

### Acceptance Criteria

- The Continue Game option shall not appear if no active game is saved.
- Starting a new game shall initialize a new empty board.
- Navigation shall not cause the active game state to be lost.

---

## FR-003: Game Board

### Requirement
The game shall display an 8×8 grid containing 64 cells.

Each cell shall have one of two states:

- Empty
- Occupied

### Acceptance Criteria

- The board shall contain exactly 8 rows.
- Every row shall contain exactly 8 cells.
- A block cannot be placed outside the board boundaries.
- An occupied cell cannot accept another block.

---

## FR-004: Block Shapes

The game shall support predefined block shapes.

### Initial Shape Categories

- Single-cell block
- Horizontal line
- Vertical line
- Square
- L-shape
- T-shape

Each shape shall have a unique identifier.

### Example Shape Model

```text
Shape
 ├── ID
 ├── Cells
 ├── Width
 └── Height
```

### Acceptance Criteria

- Every shape shall be defined using a reusable data structure.
- Adding new shapes shall not require changing the core game logic.
- A shape shall contain one or more connected cells.

---

## FR-005: Block Set Generation

The player shall receive exactly **three blocks per set**.

### Rules

- A new game shall start with three generated blocks.
- A new set shall be generated only after all three current blocks are successfully placed.
- Used blocks shall be removed from the available block area.

### Acceptance Criteria

- Exactly three blocks shall be visible at the start of each set.
- A new set shall not replace unused blocks.
- The generated blocks shall be selected from the configured shape library.

---

## FR-006: Block Selection

The player shall be able to select a currently available block.

### Acceptance Criteria

- Only unused blocks can be selected.
- A used block cannot be selected again.
- Selecting a block shall provide visual feedback.

---

## FR-007: Drag and Drop

The player shall be able to drag a selected block toward the game board.

### Required Behaviour

While dragging:

- The block shall follow the user's touch.
- The board shall display a placement preview.
- The preview shall indicate whether placement is valid.

### Acceptance Criteria

- Valid placement shall display a valid visual state.
- Invalid placement shall display an invalid visual state.
- Releasing a block in an invalid location shall return it to its original position.
- Releasing a block in a valid location shall place it on the board.

---

## FR-008: Placement Validation

A placement is valid only when:

1. Every block cell is inside the 8×8 board.
2. Every target board cell is empty.

### Acceptance Criteria

- A partially overlapping block placement shall be invalid.
- A block extending beyond the board shall be invalid.
- An invalid placement shall not modify the game state.

---

## FR-009: Block Placement

When the player releases a block at a valid location:

1. The corresponding board cells shall become occupied.
2. The placed block shall be removed from the available block set.
3. The score shall be updated.
4. Completed lines shall be checked.

### Acceptance Criteria

- The block cannot be placed twice.
- Board state shall update only after successful placement.
- The game shall process line clearing after every successful placement.

---

# 4. Line Clearing

## FR-010: Horizontal Line Detection

After every valid block placement, the game shall check all rows.

A row is complete when all 8 cells are occupied.

A complete row shall be cleared.

---

## FR-011: Vertical Line Detection

After every valid block placement, the game shall check all columns.

A column is complete when all 8 cells are occupied.

A complete column shall be cleared.

---

## FR-012: Multiple Line Clearing

A single placement may complete multiple rows and columns.

All completed lines shall be cleared as part of the same game action.

### Acceptance Criteria

- All completed lines shall be detected before clearing begins.
- A completed row and column shall not be processed independently in a way that creates inconsistent scoring.
- The number of lines cleared shall be available for score calculation.

---

# 5. Score System

## FR-013: Block Placement Score

The player shall earn points based on the number of cells in a successfully placed block.

### Initial Formula

```text
Placement Score = Number of cells in the placed block
```

Example: A 4-cell block earns 4 points.

---

## FR-014: Line Clearing Score

The player shall receive additional points for clearing lines.

### Initial Formula

| Lines Cleared | Points |
|---|---:|
| 1 | 100 |
| 2 | 250 |
| 3 | 450 |
| 4 | 700 |

The values shall be configurable constants.

---

# 6. Combo System

## FR-015: Combo Tracking

A combo shall increase when consecutive successful block placements clear at least one line.

### Rules

```text
Placement clears a line
→ Combo increases

Next placement clears a line
→ Combo increases again

Placement clears no line
→ Combo resets to zero
```

### Acceptance Criteria

- The combo shall not increase when no line is cleared.
- The combo shall reset after a successful placement with zero cleared lines.
- The current combo value shall be visible during gameplay.

---

## FR-016: Combo Bonus

The game shall provide a score bonus for higher combos.

### Initial Formula

| Combo | Bonus |
|---|---:|
| 1 | No additional bonus |
| 2 | 25% |
| 3 | 50% |
| 5+ | 100% |

The bonus values shall be configurable.

---

# 7. New Block Set

## FR-017: Generate New Blocks

After the player has successfully placed all three available blocks:

1. The game shall check whether the game is still active.
2. A new set of three blocks shall be generated.
3. The new blocks shall appear in the block selection area.

---

# 8. Game Over Detection

## FR-018: Detect Available Moves

After each successful move and whenever required, the game shall determine whether at least one currently available block can be placed somewhere on the board.

### Game Over Rule

The game is over when no available block can be placed anywhere on the board.

### Acceptance Criteria

- The game shall not end if at least one available block has a valid placement.
- The game shall end only when all remaining available blocks have zero valid placements.
- Game-over detection shall support all available block shapes.

---

# 9. Game Over Screen

## FR-019: Game Over Results

When the game ends, the application shall display:

- Final Score
- Best Score
- Highest Combo

The user shall have the following actions:

- Play Again
- Home

---

# 10. High Score

## FR-020: High Score Tracking

The application shall maintain the player's highest score locally.

### Rules

```text
If Current Score > Best Score
→ Best Score = Current Score
```

The best score shall persist after:

- Closing the application
- Restarting the device

---

# 11. Game Save and Resume

## FR-021: Automatic Save

The application shall save the active game locally after every successful block placement.

The saved state shall include:

- Board State
- Current Score
- Available Blocks
- Combo Count
- Current Game Status

---

## FR-022: Resume Game

When the application launches and an unfinished game exists, the player shall be able to continue the game from the saved state.

### Acceptance Criteria

The restored game shall contain the same:

- Board
- Score
- Available blocks
- Combo count

---

# 12. New Game

## FR-023: Start New Game

Starting a new game shall:

1. Clear the active game board.
2. Reset the score.
3. Reset the combo.
4. Generate three new blocks.
5. Save the new game state.

The best score shall not be reset.

---

# 13. Settings

## FR-024: Sound Setting

The user shall be able to:

- Enable sound
- Disable sound

The selected preference shall be stored locally.

---

## FR-025: Haptic Setting

The user shall be able to:

- Enable haptic feedback
- Disable haptic feedback

The selected preference shall persist locally.

---

# 14. Offline Support

## FR-026: Offline Gameplay

The complete MVP gameplay experience shall work without an internet connection.

The following shall function offline:

- Game board
- Block generation
- Scoring
- Combo system
- High score
- Game saving
- Game resume
- Settings

---

# 15. User Stories

## Epic 1: Start and Manage a Game

### US-001: Start a New Game

**As a player, I want to start a new game so that I can begin playing immediately.**

#### Acceptance Criteria

- A new 8×8 empty board is displayed.
- Three blocks are generated.
- The current score starts at zero.
- The combo starts at zero.

---

### US-002: Continue a Saved Game

**As a player, I want to continue my previous game so that I do not lose my progress.**

#### Acceptance Criteria

- The previous board is restored.
- The previous score is restored.
- Unused blocks are restored.
- The current combo is restored.

---

## Epic 2: Play the Game

### US-003: View Available Blocks

**As a player, I want to see my available blocks so that I can plan my next move.**

#### Acceptance Criteria

- Exactly three blocks are displayed when a new set begins.
- Used blocks disappear.
- A new set appears after all three blocks are used.

---

### US-004: Place a Block

**As a player, I want to drag a block onto the board so that I can strategically fill the grid.**

#### Acceptance Criteria

- The block follows the user's drag gesture.
- Valid positions are visually indicated.
- The block is placed only in a valid position.

---

### US-005: Prevent Invalid Placement

**As a player, I want invalid positions to be rejected so that the game rules remain fair.**

#### Acceptance Criteria

- Blocks cannot overlap existing blocks.
- Blocks cannot be placed outside the board.
- Invalid blocks return to their original location.

---

## Epic 3: Clear Lines

### US-006: Clear a Completed Row

**As a player, I want a completed horizontal row to disappear so that I can create more space.**

#### Acceptance Criteria

- All 8 occupied cells trigger a row clear.
- The row becomes empty.
- Points are awarded.

---

### US-007: Clear a Completed Column

**As a player, I want a completed vertical column to disappear so that I can create more space.**

#### Acceptance Criteria

- All 8 occupied cells trigger a column clear.
- The column becomes empty.
- Points are awarded.

---

### US-008: Clear Multiple Lines

**As a player, I want multiple completed lines to clear together so that I can earn more points.**

#### Acceptance Criteria

- All completed rows and columns are detected.
- They are cleared in the same move.
- The correct score is awarded.

---

## Epic 4: Score and Progress

### US-009: Earn Points

**As a player, I want to earn points when placing blocks and clearing lines so that I can improve my score.**

---

### US-010: Build a Combo

**As a player, I want to earn combo rewards for consecutive line clears so that strategic gameplay is more rewarding.**

---

### US-011: View My Best Score

**As a player, I want to see my highest score so that I can try to beat my personal record.**

---

## Epic 5: End the Game

### US-012: Receive a Game Over Result

**As a player, I want the game to detect when no blocks can be placed so that the game ends correctly.**

---

### US-013: Start Again

**As a player, I want to quickly start another game after losing so that I can immediately try again.**

---

## Epic 6: User Preferences

### US-014: Control Sound

**As a player, I want to enable or disable game sounds according to my preference.**

---

### US-015: Control Haptic Feedback

**As a player, I want to enable or disable haptic feedback according to my preference.**

---

# 16. Recommended AI Development Order

Do not ask an AI coding assistant to build the entire application in one prompt.

Use the following sequence:

1. Project setup and folder architecture
2. Game data types and models
3. 8×8 board engine
4. Block shape definitions
5. Block placement validation
6. Line detection and clearing
7. Score calculation
8. Game-over detection
9. React Native game UI
10. Drag and drop
11. Animations
12. Local storage
13. Sound and haptic feedback
14. Testing and bug fixing

---

# 17. Architecture Principle

The game engine should remain independent from the React Native UI.

```text
UI
↓
Game Actions
↓
Game Engine
↓
New Game State
↓
UI Update
```

The game engine should ideally use pure TypeScript functions.

This will make it easier to:

- Test game rules
- Find bugs
- Modify individual features with AI assistance
- Add new game modes later
- Maintain the project
