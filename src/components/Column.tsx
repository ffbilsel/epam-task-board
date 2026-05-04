import { useEffect, useState, type FormEvent } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { Column as ColumnType, ColumnId, Task } from '../types';
import { TaskCard } from './TaskCard';
import './Column.css';

interface Props {
  column: ColumnType;
  tasks: Task[];
  onAddTask: (columnId: ColumnId, title: string) => void;
  onUpdateTask: (id: string, patch: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  addRequestNonce?: number;
}

export function Column({
  column,
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  addRequestNonce,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [title, setTitle] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (addRequestNonce !== undefined) {
      setAdding(true);
    }
  }, [addRequestNonce]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setAdding(false);
      return;
    }
    onAddTask(column.id, title);
    setTitle('');
    setAdding(false);
  };

  return (
    <section
      ref={setNodeRef}
      className={`column${isOver ? ' column--over' : ''}`}
      aria-label={column.title}
    >
      <header className="column__header">
        <h2 className="column__title">
          {column.title}
          <span className="column__count">{tasks.length}</span>
        </h2>
      </header>

      <div className="column__list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdate={onUpdateTask}
            onDelete={onDeleteTask}
          />
        ))}
        {tasks.length === 0 && (
          <p className="column__empty">Drop tasks here</p>
        )}
      </div>

      {adding ? (
        <form className="column__add-form" onSubmit={handleSubmit}>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSubmit}
            placeholder="Task title"
            className="column__add-input"
          />
        </form>
      ) : (
        <button
          type="button"
          className="column__add-button"
          onClick={() => setAdding(true)}
        >
          + Add task
        </button>
      )}
    </section>
  );
}
