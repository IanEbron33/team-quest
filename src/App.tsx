import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminBoardPage } from './pages/AdminBoardPage';
import { TeamBoardPage } from './pages/TeamBoardPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TeamBoardPage />} />
        <Route path="/admin" element={<AdminBoardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
