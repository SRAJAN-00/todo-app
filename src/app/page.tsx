'use client'

import { useEffect, useState } from 'react';

export default function Home() {
  // Step 2: Make data dynamic with state (MODIFY phase)
  type Todo = {
    id: number;
    text: string;
    completed: boolean;
  };

  const [todos, setTodos] = useState<Todo[]>([]);

  // Step 3: Add state for the input field (CREATE phase)
  const [newTodoText, setNewTodoText] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [isInitialized, setIsInitialized] = useState(false);

  // Load todos first (runs once when component mounts)
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
    setIsInitialized(true); // Mark as initialized after loading
  }, []);

  // Save todos second (runs when todos change, but not on first load)
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('todos', JSON.stringify(todos));
    }
  }, [todos, isInitialized]);
  // Function to filter todos based on current filter state 

  // Filter todos for display (don't modify original todos array)
  const getFilteredTodos = () => {
    if (filter === 'active') {
      return todos.filter(todo => !todo.completed);
    }
    if (filter === 'completed') {
      return todos.filter(todo => todo.completed);
    }
    return todos; // 'all' case
  };

  const filteredTodos = getFilteredTodos();

  // Step 2: Add function to toggle completion
  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  // Step 3: Add function to create new todo (CREATE phase)
  const addTodo = () => {
    if (newTodoText.trim() === '') return; // Don't add empty todos
    
    const newTodo = {
      id: Date.now(), // Simple ID generation
      text: newTodoText,
      completed: false
    };
    
    setTodos([...todos, newTodo]); // Add to end of array
    setNewTodoText(''); // Clear the input
  };

  // Step 3: Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };
  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  // Split into separate functions for editing
  const startEdit = (id: number, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = () => {
    if (editText.trim() === '') return;
    
    setTodos(todos.map(todo => 
      todo.id === editingId ? { ...todo, text: editText } : todo
    ));
    setEditingId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-8">
          My Todo App
        </h1>
        
        {/* Add Todo Section - NEW! */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Add New Task
          </h2>
          <div className="flex gap-3">
            <input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="What needs to be done?"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={addTodo}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Add Task
            </button>
          </div>
        </div>
        
        {/* Todo List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Tasks ({filteredTodos.length})
            </h2>
            
            {/* Filter Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded text-sm ${
                  filter === 'all' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All ({todos.length})
              </button>
              <button onClick={() => setFilter('active')}
                className={`px-3 py-1 rounded text-sm ${
                filter==="active"?
                "bg-blue-600 text-white":
                "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
              >
                Active ({todos.filter(t => !t.completed).length})
              </button>
              <button
                onClick={() => setFilter('completed')}
                className={`px-3 py-1 rounded text-sm ${
                  filter === 'completed' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Completed ({todos.filter(t => t.completed).length})
              </button>
            </div>
          </div>
          
          {/* Todo Items */}
          <div className="space-y-3">
            {filteredTodos.map((todo) => (
              <div key={todo.id} className="flex items-center p-3 border border-gray-200 rounded-lg">
                <input 
                  type="checkbox" 
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                  className="mr-3 h-4 w-4 text-blue-600"
                />
                
                {editingId === todo.id ? (
                  // Editing mode - show input and buttons
                  <>
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          saveEdit();
                        }
                        if (e.key === 'Escape') {
                          cancelEdit();
                        }
                      }}
                      autoFocus
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="ml-3 flex gap-2">
                      <button
                        onClick={saveEdit}
                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  // Normal mode - show text and action buttons
                  <>
                    <span className={`flex-1 ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {todo.text}
                    </span>
                    <button
                      onClick={() => startEdit(todo.id, todo.text)}
                      className="ml-3 px-3 py-1 text-blue-600 hover:text-blue-800 border border-blue-600 rounded hover:bg-blue-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="ml-2 px-3 py-1 text-red-600 hover:text-red-800 border border-red-600 rounded hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
