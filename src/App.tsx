import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { COLUMNS, type ColumnId, type Task } from './types';
import { Column } from './components/Column';
import { TaskCard } from './components/TaskCard';
import './App.css';

const STORAGE_KEY = 'task-board:tasks:v1';

const initialTasks: Task[] = [
  { id: crypto.randomUUID(), title: 'Read project brief', columnId: 'todo' },
  { id: crypto.randomUUID(), title: 'Set up Vite + React + TS', columnId: 'in-progress' },
  { id: crypto.randomUUID(), title: 'Install @dnd-kit', columnId: 'done' },
];

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialTasks;
    const parsed = JSON.parse(raw) as Task[];
    if (!Array.isArray(parsed)) return initialTasks;
    return parsed;
  } catch {
    return initialTasks;
  }
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [addRequest, setAddRequest] = useState<{ columnId: ColumnId; nonce: number } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setAddRequest({ columnId: 'todo', nonce: Date.now() });
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const tasksByColumn = (columnId: ColumnId) =>
    tasks.filter((t) => t.columnId === columnId);

  const addTask = (columnId: ColumnId, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      ...prev,
      { id: crypto.randomUUID(), title: trimmed, columnId },
    ]);
  };

  const updateTask = (id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const findContainer = (id: string): ColumnId | null => {
    if (COLUMNS.some((c) => c.id === id)) return id as ColumnId;
    const task = tasks.find((t) => t.id === id);
    return task ? task.columnId : null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id);
    const task = tasks.find((t) => t.id === id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);
    if (!activeContainer || !overContainer) return;
    if (activeContainer === overContainer) return;

    setTasks((prev) => {
      const activeIndex = prev.findIndex((t) => t.id === activeId);
      if (activeIndex === -1) return prev;
      const updated = [...prev];
      updated[activeIndex] = { ...updated[activeIndex], columnId: overContainer };
      return updated;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);
    if (!activeContainer || !overContainer) return;

    if (activeId === overId && activeContainer === overContainer) return;

    setTasks((prev) => {
      // Reorder within the same column when dropping over another task.
      if (activeContainer === overContainer && activeId !== overId) {
        const activeIndex = prev.findIndex((t) => t.id === activeId);
        const overIndex = prev.findIndex((t) => t.id === overId);
        if (activeIndex === -1 || overIndex === -1) return prev;
        return arrayMove(prev, activeIndex, overIndex);
      }
      // Cross-column move already applied in dragOver; ensure column is correct.
      return prev.map((t) =>
        t.id === activeId ? { ...t, columnId: overContainer } : t,
      );
    });
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>Task Board</h1>
        <p className="app__subtitle">
          Drag cards between columns. Saved locally. Press{' '}
          <kbd className="kbd">N</kbd> to add a task.
        </p>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveTask(null)}
      >
        <main className="board">
          {COLUMNS.map((column) => {
            const columnTasks = tasksByColumn(column.id);
            return (
              <SortableContext
                key={column.id}
                id={column.id}
                items={columnTasks.map((t) => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <Column
                  column={column}
                  tasks={columnTasks}
                  onAddTask={addTask}
                  onUpdateTask={updateTask}
                  onDeleteTask={deleteTask}
                  addRequestNonce={
                    addRequest && addRequest.columnId === column.id
                      ? addRequest.nonce
                      : undefined
                  }
                />
              </SortableContext>
            );
          })}
        </main>

        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} dragOverlay /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
