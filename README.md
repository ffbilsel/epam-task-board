# Task Board

A Kanban-style task board built with **React + TypeScript + Vite** and drag-and-drop powered by [`@dnd-kit`](https://dndkit.com/).

## Features

- Three columns: **To Do**, **In Progress**, **Done**
- Drag and drop tasks between columns and reorder within a column
- Add, edit (double-click), and delete tasks
- Keyboard-accessible drag-and-drop (focus a card, press Space, arrow keys, Space to drop)
- State persisted to `localStorage`

## Getting started

> Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically http://localhost:5173).

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — type-check and build for production
- `npm run preview` — preview the production build

## Project structure

```
src/
  App.tsx              # Board, DnD context, state
  types.ts             # Task / Column types and column config
  components/
    Column.tsx         # Droppable column
    TaskCard.tsx       # Sortable task card
```
