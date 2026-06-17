import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import GamePage from "./pages/GamePage";
import ResultPage from "./pages/ResultPage";
import TutorialPage from "./pages/TutorialPage";
import LevelsPage from "./pages/LevelsPage";
import ScoresPage from "./pages/ScoresPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/game/:levelId" element={<GamePage />} />
        <Route path="/result/:levelId" element={<ResultPage />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        <Route path="/levels" element={<LevelsPage />} />
        <Route path="/scores" element={<ScoresPage />} />
      </Routes>
    </Router>
  );
}
