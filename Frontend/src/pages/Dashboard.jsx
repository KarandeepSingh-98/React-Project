import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";

const priorities = ["Low", "Medium", "High"];
const API_URL = "https://react-project-ty31.vercel.app/api/tasks";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: "", description: "", dueDate: "", priority: "Medium" });
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editTask, setEditTask] = useState({ id: null, title: "", description: "", dueDate: "", priority: "Medium" });

  // Fetch tasks from API
  useEffect(() => {
    axios
      .get(API_URL)
      .then(res => {
        if (res.data.result === "success") {
          const formattedTasks = res.data.data.map(task => ({ ...task, id: task._id }));
          setTasks(formattedTasks);
        }
      })
      .catch(console.error);
  }, []);

  // Stats
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    return { total, completed, pending: total - completed };
  }, [tasks]);

  // Sorting priority + due date
  const priorityOrder = { High: 1, Medium: 2, Low: 3 };
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task =>
        filter === "completed" ? task.completed :
        filter === "pending" ? !task.completed : true
      )
      .filter(task =>
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return new Date(a.dueDate || "9999-12-31") - new Date(b.dueDate || "9999-12-31");
      });
  }, [tasks, filter, search]);

  // Time left function
  const getTimeLeft = (dueDate) => {
    if (!dueDate) return "No due date";
    const diff = new Date(dueDate) - new Date();
    if (diff <= 0) return "Overdue!";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    return `${days}d ${hours}h left`;
  };

  // Add Task
  const handleAddTask = async () => {
    if (!newTask.title.trim()) return alert("Task title is required");
    try {
      const res = await axios.post(`${API_URL}/createTask`, { ...newTask, completed: false });
      if (res.data.result === "success") {
        setTasks([{ ...res.data.data, id: res.data.data._id }, ...tasks]);
        setNewTask({ title: "", description: "", dueDate: "", priority: "Medium" });
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Toggle complete
  const handleToggleComplete = async (id) => {
    const task = tasks.find(t => t.id === id);
    try {
      const res = await axios.put(`${API_URL}/${id}`, { ...task, completed: !task.completed });
      if (res.data.result === "success") {
        setTasks(tasks.map(t => (t.id === id ? { ...res.data.data, id: res.data.data._id } : t)));
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      const res = await axios.delete(`${API_URL}/${id}`);
      if (res.data.result === "success") {
        setTasks(tasks.filter(task => task.id !== id));
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Edit
  const handleEditStart = (task) => {
    setEditTask({ id: task.id, title: task.title, description: task.description, dueDate: task.dueDate, priority: task.priority });
  };

  const handleEditSave = async () => {
    if (!editTask.title.trim()) return alert("Task title is required");
    try {
      const res = await axios.put(`${API_URL}/${editTask.id}`, { ...editTask });
      if (res.data.result === "success") {
        setTasks(tasks.map(task => (task.id === editTask.id ? { ...task, ...editTask } : task)));
        setEditTask({ id: null, title: "", description: "", dueDate: "", priority: "Medium" });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditCancel = () => setEditTask({ id: null, title: "", description: "", dueDate: "", priority: "Medium" });

  return (
    <div className="max-w-6xl mx-auto p-6  bg-gray-900 to-gray-200 min-h-screen">
      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
        <div className="bg-white shadow-md rounded-xl p-4 font-semibold text-gray-800">
          Total Tasks: <span className="text-xl">{stats.total}</span>
        </div>
        <div className="bg-green-100 shadow-md rounded-xl p-4 font-semibold text-green-800">
          Completed: <span className="text-xl">{stats.completed}</span>
        </div>
        <div className="bg-yellow-100 shadow-md rounded-xl p-4 font-semibold text-yellow-800">
          Pending: <span className="text-xl">{stats.pending}</span>
        </div>
      </div>

      {/* Add Task */}
      <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-900">✨ Add New Task</h2>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Task title *"
            className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-700 outline-none"
            value={newTask.title}
            onChange={e => setNewTask({ ...newTask, title: e.target.value })}
          />
          <textarea
            placeholder="Description (optional)"
            className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-700 outline-none"
            rows={3}
            value={newTask.description}
            onChange={e => setNewTask({ ...newTask, description: e.target.value })}
          />
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <input
              type="date"
              className="border rounded-xl px-4 py-2 w-full sm:w-auto focus:ring-2 focus:ring-gray-700 outline-none"
              value={newTask.dueDate}
              onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
            />
            <select
              className="border rounded-xl px-4 py-2 w-full sm:w-auto focus:ring-2 focus:ring-gray-700 outline-none"
              value={newTask.priority}
              onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
            >
              {priorities.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <button
              onClick={handleAddTask}
              className="bg-gray-800 text-white px-6 py-2 rounded-xl hover:scale-105 transition-transform w-full sm:w-auto shadow"
            >
              ➕ Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
        <div className="flex gap-3">
          {["all", "completed", "pending"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2 rounded-xl shadow ${
                filter === f ? "bg-gray-800 text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="🔍 Search tasks..."
          className="border rounded-xl px-4 py-2 w-full sm:w-64 focus:ring-2 text-white focus:ring-gray-100 outline-none"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Task List */}
      <ul className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTasks.length === 0 && (
          <li className="text-center text-gray-500 col-span-full">No tasks found.</li>
        )}
        {filteredTasks.map(task => (
          <li
            key={task.id}
            className={`bg-white p-5 rounded-2xl shadow-md flex flex-col justify-between transition hover:shadow-lg ${
              task.completed ? "opacity-60 line-through" : ""
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => handleToggleComplete(task.id)}
                className="mt-1 h-5 w-5 accent-gray-800"
              />
              <div className="flex-1">
                {editTask.id === task.id ? (
                  <>
                    <input
                      type="text"
                      value={editTask.title}
                      onChange={e => setEditTask({ ...editTask, title: e.target.value })}
                      className="border rounded-xl px-2 py-1 mb-2 w-full focus:ring-2 focus:ring-gray-700 outline-none"
                    />
                    <textarea
                      value={editTask.description}
                      onChange={e => setEditTask({ ...editTask, description: e.target.value })}
                      className="border rounded-xl px-2 py-1 mb-2 w-full focus:ring-2 focus:ring-gray-700 outline-none"
                      rows={2}
                    />
                  </>
                ) : (
                  <>
                    <div className="font-semibold text-lg text-gray-900">{task.title}</div>
                    {task.description && <p className="text-gray-600 text-sm">{task.description}</p>}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-between items-center mt-4 gap-2">
              {editTask.id === task.id ? (
                <>
                  <input
                    type="date"
                    value={editTask.dueDate}
                    onChange={e => setEditTask({ ...editTask, dueDate: e.target.value })}
                    className="border rounded-xl px-2 py-1 focus:ring-2 focus:ring-gray-700 outline-none"
                  />
                  <select
                    value={editTask.priority}
                    onChange={e => setEditTask({ ...editTask, priority: e.target.value })}
                    className="border rounded-xl px-2 py-1 focus:ring-2 focus:ring-gray-700 outline-none"
                  >
                    {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <button
                    onClick={handleEditSave}
                    className="bg-green-600 text-white px-4 py-1 rounded-xl hover:bg-green-700 transition shadow"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleEditCancel}
                    className="bg-gray-400 text-white px-4 py-1 rounded-xl hover:bg-gray-500 transition shadow"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <div className="flex flex-col text-sm text-gray-700">
                    <span>Due: {task.dueDate || "No due date"}</span>
                    <span>{getTimeLeft(task.dueDate)}</span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-xl text-white text-sm shadow ${
                      task.priority === "High"
                        ? "bg-red-600"
                        : task.priority === "Medium"
                        ? "bg-amber-500"
                        : "bg-green-600"
                    }`}
                  >
                    {task.priority}
                  </span>
                  <button
                    onClick={() => handleEditStart(task)}
                    className="bg-gray-700 text-white px-4 py-1 rounded-xl hover:bg-gray-800 transition shadow"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="bg-red-600 text-white px-4 py-1 rounded-xl hover:bg-red-700 transition shadow"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
