# Snake Game - Project Context

## Project Overview
Modern Snake game built with HTML5 Canvas, TailwindCSS, and vanilla JavaScript.

## Phase Progress

### Phase 1: Core Game Setup ✅ COMPLETE
**Files Created:**
- `index.html` - Main HTML with canvas and TailwindCSS CDN
- `style.css` - Dark purple/gray theme styles
- `game.js` - Core game logic with ES modules

**Features Implemented:**
- Snake class with movement (Arrow Keys + WASD)
- Food spawning (random position, not on snake body)
- Collision detection (walls + self)
- Game loop with requestAnimationFrame (60fps, 15 ticks/sec)
- Score display (+10 per food)
- Start screen overlay
- Game over screen with restart button

**Rendering:**
- Gradient green snake (lighter head → darker tail) with eyes
- Red/coral apple-shaped food with stem, leaf, and shine
- Checkerboard background (two dark colors)
- Subtle purple grid overlay

**Tech Stack:**
- HTML5 Canvas (600x600)
- TailwindCSS via CDN
- Vanilla JS with ES modules

---

### Phase 2: Levels & Scoring ✅ COMPLETE
**Files Modified:**
- `game.js` - Added level system, speed scaling, obstacles, score multiplier
- `index.html` - Added level indicator, level-up overlay
- `style.css` - Added level-up overlay styling

**Features Implemented:**
- Level system (progress every 50 points)
- Speed increase per level (reduced interval)
- Score multiplier: level × 10 points per food
- Level display in UI (Level: X | Score: Y)
- Level-up overlay with 1.5s pause animation
- Obstacles at level 3+ (3-5 random purple blocks)
- Obstacle collision detection
- Safe zone around snake spawn for obstacles

**Gameplay:**
- Level 1: Standard speed (1000/15ms), no obstacles
- Level 2: Faster, no obstacles
- Level 3+: Faster + random obstacles
- Score multiplier increases per level

**Rendering:**
- Purple gradient obstacles with highlights
- Glassmorphism level-up overlay
- Smooth opacity transitions

---

### Phase 3: High Scores & UI Polish ✅ COMPLETE
**Files Modified:**
- `game.js` - Added high scores, audio, particles, touch controls
- `index.html` - Added start screen, game over modal, pause overlay, touch buttons
- `style.css` - Added neon effects, animations, responsive styles

**Features Implemented:**

1. **High Score System**
   - HighScoreManager class with localStorage persistence
   - Top 10 scores stored (name + score + level + date)
   - Name input form on game over if top 10
   - "NEW HIGH SCORE!" celebration for top 3 positions
   - Top 5 leaderboard on start screen

2. **UI Polish**
   - Start screen with neon glowing "SNAKE" title
   - Animated letter effects with different colors
   - "Press SPACE or tap to start" instruction
   - High scores leaderboard (top 5, scrollable)
   - Game over modal with final score, level, name input
   - "Play Again" and "Main Menu" buttons
   - Score pulse animation when eating food
   - Best score indicator in HUD
   - Pause overlay (press P)

3. **Audio System**
   - Web Audio API (no external files)
   - Eat food: ascending beep (600→800Hz)
   - Level up: ascending tones (400→500→600→800Hz)
   - Game over: descending tones (400→300→200Hz)

4. **Visual Effects**
   - 12 particles on food collection (fade over 500ms)
   - 8 sparkles around snake head when eating
   - Neon glow effects on title and buttons

5. **Mobile Support**
   - Touch swipe detection (up/down/left/right)
   - On-screen arrow buttons for touch devices
   - Responsive canvas sizing
   - Touch-action CSS for better mobile UX

**Design:**
- Neon/cyberpunk aesthetic with glowing borders
- Each letter of "SNAKE" has unique color and glow
- Text-shadow animations for pulsing effects
- Purple/gray gradients matching Phase 1 & 2 theme
- Glassmorphism overlays maintained

---

## Decisions Made
- Used glassmorphism style for overlays
- Purple/gray gradients (not blue/pink) for modern dark theme
- 15 game ticks per second for smooth but responsive gameplay
- ES modules pattern for clean code organization
- 50 points threshold per level (configurable via POINTS_PER_LEVEL)
- 1.5 second pause on level-up for readability
- Purple obstacles matching theme aesthetic
- localStorage key: `snakeGameHighScores`
- Web Audio API for simple on-demand sounds
- Top 5 displayed on start screen, top 10 stored

## Current State
**COMPLETE** - All 3 phases finished. Game has:
- Progressive difficulty with levels, speed increases, and obstacles
- Persistent high scores with leaderboard
- Neon cyberpunk UI with animations
- Audio feedback for all actions
- Touch controls for mobile play

---