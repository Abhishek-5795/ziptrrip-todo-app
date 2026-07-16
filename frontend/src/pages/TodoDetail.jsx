import React, { useState, useEffect } from 'react';
import { getTodoById, updateStatus, deleteTodo } from '../api/todos';
import { getUser, logout } from '../api/auth';

export default function TodoDetail() {
  const user = getUser();
  const initials = (user?.name || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const id = new URLSearchParams(window.location.search).get('id');

  useEffect(() => {
    if (!id) { setError('No todo ID provided'); setLoading(false); return; }
    getTodoById(id)
      .then(res => { setTodo(res.data.todo); setLoading(false); })
      .catch(() => { setError('Todo not found'); setLoading(false); });
  }, [id]);

  const handleStatusChange = async (status) => {
    await updateStatus(id, status);
    setTodo(t => ({ ...t, status }));
  };

  const handleDelete = async () => {
    if (!confirm('Delete this todo?')) return;
    await deleteTodo(id);
    window.location.href = '/';
  };

  const Navbar = () => (
    <div className="navbar">
      <div className="brand"><span className="brand-mark">Z</span>Ziptrrip</div>
      <div className="navbar-user">
        <div className="user-chip">
          <span className="avatar">{initials}</span>
          {user?.name}
        </div>
        <button className="logout-btn" onClick={logout}>Log out</button>
      </div>
    </div>
  );

  if (loading) return (
    <>
      <Navbar />
      <div className="container"><p>Loading...</p></div>
    </>
  );
  if (error) return (
    <>
      <Navbar />
      <div className="container">
        <a className="back-btn" href="/">← Back to todos</a>
        <div className="alert alert-error">{error}</div>
      </div>
    </>
  );

  const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && todo.status !== 'completed';

  return (
    <>
      <Navbar />
      <div className="container">
      <a className="back-btn" href="/">← Back to todos</a>
      <div className="detail-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <span className={`badge badge-${todo.priority}`} style={{ marginRight: '8px' }}>{todo.priority} priority</span>
            <span className={`badge badge-${todo.status}`}>{todo.status}</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select
              value={todo.status}
              onChange={e => handleStatusChange(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
          </div>
        </div>

        <div className="detail-title">{todo.title}</div>
        {todo.description && <div className="detail-desc">{todo.description}</div>}

        <div className="detail-grid">
          <div className="detail-field">
            <label>Created</label>
            <p>{new Date(todo.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="detail-field">
            <label>Last Updated</label>
            <p>{new Date(todo.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          {todo.dueDate && (
            <div className="detail-field">
              <label>Due Date</label>
              <p style={{ color: isOverdue ? '#ef4444' : 'inherit' }}>
                {new Date(todo.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                {isOverdue && ' ⚠️ Overdue'}
              </p>
            </div>
          )}
          <div className="detail-field">
            <label>Priority</label>
            <p style={{ textTransform: 'capitalize' }}>{todo.priority}</p>
          </div>
        </div>

        {todo.tags?.length > 0 && (
          <div>
            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.5px' }}>Tags</label>
            <div className="tags" style={{ marginTop: '6px' }}>
              {todo.tags.map(t => <span key={t} className="tag">#{t}</span>)}
            </div>
          </div>
        )}
      </div>
      </div>
    </>
  );
}
