// frontend/src/App.jsx
import { useState, useEffect } from 'react';
import Editor from './pages/Editor';
import Landing from './pages/Landing';

export default function App() {
  const [page, setPage] = useState('editor');

  return (
    <div className="app">
      {page === 'editor' ? <Editor /> : <Landing />}
    </div>
  );
}
