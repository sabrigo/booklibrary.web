import { Routes, Route, Navigate } from 'react-router-dom';
import { LibraryPage } from '../features/books/pages/LibraryPage';
import { ErrorBoundary } from '../shared/components/ErrorBoundary';

export function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Navigate to="/library" replace />} />
        <Route path="/library" element={<LibraryPage />} />
      </Routes>
    </ErrorBoundary>
  );
}
