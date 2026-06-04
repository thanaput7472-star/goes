'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

export default function TodoList({ initialTodos }: { initialTodos: Todo[] }) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTodo }),
      });

      if (res.ok) {
        const addedTodo = await res.json();
        setTodos([addedTodo, ...todos]);
        setNewTodo('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string, completed: boolean) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed }),
      });

      if (res.ok) {
        const updated = await res.json();
        setTodos(todos.map(t => t.id === id ? updated : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setTodos(todos.filter(t => t.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="glass-card" style={{ maxWidth: '600px', width: '90vw' }}>
      <div className="header-container">
        <h1 className="title" style={{ marginBottom: 0 }}>My Tasks</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/history" style={{ textDecoration: 'none' }}>
            <button className="logout-btn" style={{ background: 'rgba(138, 43, 226, 0.2)' }}>History</button>
          </Link>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        <input
          type="text"
          className="input-field"
          style={{ marginBottom: 0 }}
          placeholder="What needs to be done?"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          disabled={loading}
        />
        <button type="submit" className="btn-primary" style={{ width: 'auto', marginTop: 0 }} disabled={loading}>
          Add
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {todos.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No tasks yet. Enjoy your day!</p>
        ) : (
          todos.map(todo => (
            <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                className="checkbox"
                checked={todo.completed}
                onChange={() => handleToggle(todo.id, todo.completed)}
              />
              <div style={{ flexGrow: 1, marginLeft: '1rem', display: 'flex', flexDirection: 'column' }}>
                <span className="todo-text" style={{ marginLeft: 0 }}>{todo.title}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  บันทึกเมื่อ: {new Date(todo.createdAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <button className="btn-icon" onClick={() => handleDelete(todo.id)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
