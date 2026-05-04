import { useState, type KeyboardEvent } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../types';
import './TaskCard.css';

interface Props {
  task: Task;
  onUpdate?: (id: string, patch: Partial<Task>) => void;
  onDelete?: (id: string) => void;
  dragOverlay?: boolean;
}

export function TaskCard({ task, onUpdate, onDelete, dragOverlay }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled: dragOverlay });

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== task.title) {
      onUpdate?.(task.id, { title: trimmed });
    } else {
      setDraft(task.title);
    }
    setEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      setDraft(task.title);
      setEditing(false);
    }
  };

  const className = [
    'task-card',
    isDragging ? 'task-card--dragging' : '',
    dragOverlay ? 'task-card--overlay' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={className}
      {...attributes}
      {...listeners}
    >
      {editing ? (
        <input
          autoFocus
          className="task-card__input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <p
          className="task-card__title"
          onDoubleClick={(e) => {
            e.stopPropagation();
            if (!dragOverlay) setEditing(true);
          }}
        >
          {task.title}
        </p>
      )}

      {!dragOverlay && !editing && (
        <div className="task-card__actions">
          {onUpdate && (
            <button
              type="button"
              className="task-card__action"
              aria-label="Edit task"
              title="Edit"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
            >
              ✎
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="task-card__action task-card__action--danger"
              aria-label="Delete task"
              title="Delete"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
            >
              ×
            </button>
          )}
        </div>
      )}
    </article>
  );
}
