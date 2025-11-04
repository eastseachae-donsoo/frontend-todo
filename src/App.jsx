import { useState, useEffect } from 'react';
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api/todoApi';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  // 할일 목록 불러오기
  const loadTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const todosData = await fetchTodos();
      setTodos(todosData);
    } catch (err) {
      setError(err.message || '할일 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 시 할일 목록 불러오기
  useEffect(() => {
    loadTodos();
  }, []);

  // 할일 추가
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) {
      setError('할 일 제목을 입력해주세요.');
      return;
    }

    try {
      setError(null);
      const newTodo = await createTodo(newTodoTitle.trim());
      setTodos([newTodo, ...todos]);
      setNewTodoTitle('');
    } catch (err) {
      setError(err.message || '할일 추가에 실패했습니다.');
    }
  };

  // 할일 수정 시작
  const handleStartEdit = (todo) => {
    setEditingId(todo._id);
    setEditingTitle(todo.title);
    setError(null);
  };

  // 할일 수정 취소
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle('');
    setError(null);
  };

  // 할일 수정 완료
  const handleSaveEdit = async (id) => {
    if (!editingTitle.trim()) {
      setError('할 일 제목을 입력해주세요.');
      return;
    }

    try {
      setError(null);
      const updatedTodo = await updateTodo(id, editingTitle.trim());
      setTodos(todos.map(todo => 
        todo._id === id ? updatedTodo : todo
      ));
      setEditingId(null);
      setEditingTitle('');
    } catch (err) {
      setError(err.message || '할일 수정에 실패했습니다.');
    }
  };

  // 할일 삭제
  const handleDeleteTodo = async (id) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) {
      return;
    }

    try {
      setError(null);
      await deleteTodo(id);
      setTodos(todos.filter(todo => todo._id !== id));
    } catch (err) {
      setError(err.message || '할일 삭제에 실패했습니다.');
    }
  };

  return (
    <div className="app">
      <div className="container">
        <h1>할 일 목록</h1>

        {/* 에러 메시지 */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* 할일 추가 폼 */}
        <form onSubmit={handleAddTodo} className="todo-form">
          <input
            type="text"
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            placeholder="새 할 일을 입력하세요..."
            className="todo-input"
          />
          <button type="submit" className="btn btn-primary">
            추가
          </button>
        </form>

        {/* 할일 목록 */}
        {loading ? (
          <div className="loading">로딩 중...</div>
        ) : todos.length === 0 ? (
          <div className="empty-state">할 일이 없습니다.</div>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo._id} className="todo-item">
                {editingId === todo._id ? (
                  // 수정 모드
                  <div className="edit-mode">
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      className="todo-input edit-input"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveEdit(todo._id)}
                      className="btn btn-save"
                    >
                      저장
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="btn btn-cancel"
                    >
                      취소
                    </button>
                  </div>
                ) : (
                  // 보기 모드
                  <div className="todo-content">
                    <span className="todo-title">{todo.title}</span>
                    <div className="todo-actions">
                      <button
                        onClick={() => handleStartEdit(todo)}
                        className="btn btn-edit"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleDeleteTodo(todo._id)}
                        className="btn btn-delete"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
