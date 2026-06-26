# 🤖 NPC AI System

The NPC AI controls non-player opponents by evaluating every possible move on the board and selecting actions based on **difficulty**, **strategy**, and **reaction speed**.

The AI does not cheat, does not read hidden state, and uses the same game rules as human players.

---

## 🧠 Decision Process

For each NPC turn:

1. The entire board is scanned
2. Every possible move is simulated
3. Each move receives a numerical score
4. Moves are filtered based on difficulty
5. One move is selected (with controlled randomness)

This approach creates **predictable rules** with **unpredictable outcomes**.

---

## 🎯 Difficulty Levels

### 🟢 Easy

- Completely random move selection
- No board evaluation
- No strategy applied
- Highest randomness and fastest turns

**Best for:** beginners, kids, casual play

---

### 🟡 Medium

- All possible moves are evaluated
- Only moves with a **positive score** are considered
- One valid move is chosen at random

**Behavior:**
- Feels human
- Avoids obviously bad moves
- Still makes mistakes

---

### 🔴 Hard

- All possible moves are evaluated
- Only the **highest-scoring move(s)** are considered
- Random choice only if multiple best moves exist

**Behavior:**
- Highly competitive
- Minimal randomness
- Optimal play

---

## 🧩 Strategy Profiles

Strategies define **how gains and losses are weighted** during move evaluation.

### ⚖️ Balanced (Default)

- Equal value for capturing and losing cells
- Stable and predictable behavior

---

### 🔥 Aggressive

- Strongly prioritizes capturing cells
- Accepts territorial losses
- Focuses on expansion and pressure

---

### 🛡 Defensive

- Strongly penalizes losing owned cells
- Prefers safe and conservative moves
- Slower but harder to break

---

## 📊 Move Scoring Logic

Each simulated move tracks all affected cells:

- Captured cells increase the score
- Lost cells decrease the score
- Final score depends on the selected strategy

This allows the same logic to produce very different behaviors depending on strategy.

---

## ⏱ Reaction Speed

Reaction speed controls the delay before the NPC executes a move.

### Available Speeds

- **Slow:** ~1.4 – 2.2 seconds  
- **Normal:** ~0.8 – 1.3 seconds  
- **Fast:** ~0.3 – 0.6 seconds  

Delays include randomness to prevent robotic timing.

---

## 🧪 Fallback Behavior

If no valid move matches the difficulty constraints:

- A random board position is selected

This guarantees:
- No deadlocks
- Continuous gameplay
- Stable game flow

---

## 📋 Summary

### Difficulty Comparison

| Difficulty | Evaluation | Randomness | Play Style |
|----------|------------|------------|------------|
| Easy     | None       | High       | Casual     |
| Medium   | Partial    | Medium     | Balanced   |
| Hard     | Full       | Low        | Competitive |

### Strategy Comparison

| Strategy   | Attack Focus | Defense Focus |
|-----------|--------------|---------------|
| Balanced  | Medium       | Medium        |
| Aggressive| High         | Low           |
| Defensive | Low          | High          |

---

## 🎯 Design Principles

- Same rules for humans and NPCs
- No hidden advantages
- Fully explainable decisions
- Difficulty changes filtering, not logic

**Simple rules. Emergent intelligence.**
