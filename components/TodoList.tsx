
import React, { useState } from 'react';
import { SadhanaTask } from '../types';

interface TodoListProps {
  tasks: SadhanaTask[];
  onUpdate: (tasks: SadhanaTask[]) => void;
}

const TodoList: React.FC<TodoListProps> = ({ tasks, onUpdate }) => {
  const [inputValue, setInputValue] = useState('');

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const newTask: SadhanaTask = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      completed: false
    };
    onUpdate([...tasks, newTask]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    onUpdate(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    onUpdate(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-sm border border-pink-50">
        <h3 className="text-lg font-bold text-pink-600 spiritual-font mb-4">Daily Sadhana</h3>
        
        <form onSubmit={addTask} className="flex gap-2 mb-6">
          <input 
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add spiritual goal..."
            className="flex-1 px-4 py-2 rounded-xl bg-pink-50/50 border border-pink-100 text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
          <button type="submit" className="bg-pink-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-pink-600 transition-colors">
            Add
          </button>
        </form>

        <div className="space-y-2">
          {tasks.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-10 italic">Your devotion is your journey. Add goals above.</p>
          ) : (
            tasks.map(task => (
              <div key={task.id} className="flex items-center justify-between group bg-white p-3 rounded-xl border border-pink-50 hover:border-pink-200 transition-all">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${task.completed ? 'bg-pink-500 border-pink-500 text-white' : 'border-pink-200'}`}
                  >
                    {task.completed && (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                  <span className={`text-sm ${task.completed ? 'text-slate-300 line-through' : 'text-slate-600'}`}>
                    {task.text}
                  </span>
                </div>
                <button 
                  onClick={() => deleteTask(task.id)}
                  className="text-slate-300 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoList;
