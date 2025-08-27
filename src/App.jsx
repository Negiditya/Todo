import { useState, useEffect } from 'react'
import { TodoProvider } from './contexts'
import './App.css'
import TodoForm from './components/TodoForm'
import TodoItem from './components/TodoItem'

function App() {
  const [todos, setTodos] = useState([])
  const [advice, setAdvice] = useState('')
  const [loadingAdvice, setLoadingAdvice] = useState(false)
  const [adviceError, setAdviceError] = useState('')

  // ---------- Todos CRUD ----------
  const addTodo = (todo) => {
    setTodos((prev) => [{ id: Date.now(), ...todo }, ...prev])
  }

  const updateTodo = (id, todo) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? todo : t)))
  }

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }

  const toggleComplete = (id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  // ---------- Persistence ----------
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('todos'))
    if (saved && saved.length) setTodos(saved)
  }, [])

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  // ---------- Advice API ----------
  const fetchAdvice = async () => {
    setLoadingAdvice(true)
    setAdviceError('')
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    try {
      // cache: 'no-store' to avoid CDN caching repeating same advice
      const res = await fetch('https://api.adviceslip.com/advice', {
        cache: 'no-store',
        signal: controller.signal,
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setAdvice(data?.slip?.advice ?? '')
    } catch (err) {
      setAdviceError('Could not load advice. Try again.')
    } finally {
      clearTimeout(timeout)
      setLoadingAdvice(false)
    }
  }

  useEffect(() => {
    fetchAdvice()
  }, [])

  // ---------- UI ----------
  return (
    <TodoProvider value={{ todos, addTodo, updateTodo, deleteTodo, toggleComplete }}>
      <div className="bg-[#172842] min-h-screen py-8 px-3">
        <div className="w-full max-w-2xl mx-auto shadow-md rounded-lg px-6 py-6 text-white bg-[#1e3558]">

          {/* Advice header */}
          <div className="mb-6 rounded-xl bg-gradient-to-r from-indigo-400/20 via-sky-300/10 to-emerald-300/20 border border-white/10 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-center italic text-lg text-gray-100 flex-1">
                {adviceError
                  ? adviceError
                  : advice
                  ? `“${advice}”`
                  : 'Loading a tip for today…'}
              </p>
              <button
                onClick={fetchAdvice}
                disabled={loadingAdvice}
                className="rounded-lg px-3 py-1.5 bg-white/10 hover:bg-white/20 disabled:opacity-60 border border-white/20 whitespace-nowrap"
                title="Get a new tip"
              >
                {loadingAdvice ? 'Loading…' : 'New Tip'}
              </button>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-center mb-6">Manage Your Todos</h1>

          {/* Todo Form */}
          <div className="mb-4">
            <TodoForm />
          </div>

          {/* Todo List */}
          <div className="flex flex-col gap-y-3">
            {todos.length ? (
              todos.map((todo) => (
                <div key={todo.id} className="w-full">
                  <TodoItem todo={todo} />
                </div>
              ))
            ) : (
              <p className="text-center text-gray-300 mt-4">
                No tasks yet. Add one above ✨
              </p>
            )}
          </div>
        </div>
      </div>
    </TodoProvider>
  )
}

export default App

