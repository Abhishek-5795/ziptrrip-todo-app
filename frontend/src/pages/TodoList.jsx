import React, { useState, useEffect, useCallback } from 'react';
import { getTodos, createTodo, updateTodo, deleteTodo, updateStatus, deleteCompleted } from '../api/todos';
import { getUser, logout } from '../api/auth';

const EMPTY_FORM = { title: '', description: '', priority: 'medium', status: 'pending', dueDate: '', tags: '' };

export default function TodoList() {
  const user = getUser();
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [modal, setModal] = useState(false);
  const [editTodo, setEditTodo] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTodos = useCallback(async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;
      const res = await getTodos(params);
      setTodos(res.data.todos);
      setStats(res.data.stats);
    } catch {
      setError('Failed to load todos');
    }
  }, [filters]);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  const openCreate = () => { setEditTodo(null); setForm(EMPTY_FORM); setModal(true); setError(''); };
  const openEdit = (todo) => {
    setEditTodo(todo);
    setForm({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority,
      status: todo.status,
      dueDate: todo.dueDate ? todo.dueDate.slice(0, 10) : '',
      tags: todo.tags?.join(', ') || '',
    });
    setModal(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        dueDate: form.dueDate || undefined,
      };
      if (editTodo) {
        await updateTodo(editTodo._id, payload);
      } else {
        await createTodo(payload);
      }
      setModal(false);
      fetchTodos();
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || 'Failed to save todo');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this todo?')) return;
    await deleteTodo(id);
    fetchTodos();
  };

  const handleStatusChange = async (id, status) => {
    await updateStatus(id, status);
    fetchTodos();
  };

  const handleDeleteCompleted = async () => {
    if (!confirm('Delete all completed todos?')) return;
    await deleteCompleted();
    fetchTodos();
  };

  const isOverdue = (date) => date && new Date(date) < new Date();
  const progressPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const initials = (user?.name || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <>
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

      <div className="container">
        <div className="header">
          <div>
            <h1>Your todos</h1>
            <div className="subtitle">
              {stats.total === 0 ? 'Nothing on your plate yet' : `${stats.completed} of ${stats.total} done · ${progressPct}%`}
            </div>
          </div>
          <div className="header-actions">
            {stats.completed > 0 && (
              <button className="btn btn-secondary" onClick={handleDeleteCompleted}>Clear Completed</button>
            )}
            <button className="btn btn-primary" onClick={openCreate}>+ New Todo</button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats">
          <div className="stat-box"><div className="num">{stats.total}</div><div className="label">Total</div></div>
          <div className="stat-box accent-warning"><div className="num">{stats.pending}</div><div className="label">Pending</div></div>
          <div className="stat-box accent-primary"><div className="num">{stats.inProgress}</div><div className="label">In Progress</div></div>
          <div className="stat-box accent-success"><div className="num">{stats.completed}</div><div className="label">Completed</div></div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Filters */}
        <div className="filters">
          <input
            placeholder="🔍 Search todos..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
          <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            <option value="">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Todo List */}
        {todos.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🗒️</div>
            <h3>No todos found</h3>
            <p>Create a new todo to get started</p>
          </div>
        ) : (
          todos.map(todo => (
            <div key={todo._id} className={`todo-item ${todo.priority} ${todo.status === 'completed' ? 'completed' : ''}`}>
              <div style={{ flex: 1 }}>
                <a
                  className="todo-title"
                  href={`/todo.html?id=${todo._id}`}
                >
                  {todo.status === 'completed' ? '✅ ' : ''}{todo.title}
                </a>
                {todo.description && <div className="todo-desc">{todo.description}</div>}
                <div className="todo-meta">
                  <span className={`badge badge-${todo.status}`}>{todo.status}</span>
                  <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
                  {todo.dueDate && (
                    <span className={`due-date ${isOverdue(todo.dueDate) && todo.status !== 'completed' ? 'overdue' : ''}`}>
                      📅 {new Date(todo.dueDate).toLocaleDateString()}
                      {isOverdue(todo.dueDate) && todo.status !== 'completed' ? ' (Overdue)' : ''}
                    </span>
                  )}
                  {todo.tags?.length > 0 && (
                    <div className="tags">{todo.tags.map(t => <span key={t} className="tag">#{t}</span>)}</div>
                  )}
                </div>
              </div>
              <div className="todo-actions">
                <select
                  value={todo.status}
                  onChange={e => handleStatusChange(todo._id, e.target.value)}
                  style={{ width: 'auto', padding: '5px 8px', marginBottom: 0, fontSize: '0.8rem' }}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(todo)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(todo._id)}>Delete</button>
              </div>
            </div>
          ))
        )}

        {/* Modal */}
        {modal && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
            <div className="modal">
              <h2>{editTodo ? 'Edit Todo' : 'Create Todo'}</h2>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={handleSubmit}>
                <label>Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="What needs to be done?" />
                <label>Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Add details..." />
                <div className="form-row">
                  <div>
                    <label>Priority</label>
                    <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label>Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
                <label>Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
                <label>Tags (comma separated)</label>
                <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="work, personal, urgent" />
                <div className="modal-actions">
                  <button className="btn btn-primary" type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editTodo ? 'Update' : 'Create'}
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={() => setModal(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
