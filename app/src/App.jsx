import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Shell from './components/Shell.jsx';
import Cards from './screens/Cards.jsx';
import Home from './screens/Home.jsx';

export default function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
