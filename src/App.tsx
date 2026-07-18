import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MapPage from "@/pages/MapPage";
import LevelPage from "@/pages/LevelPage";
import CodexPage from "@/pages/CodexPage";
import AchievementsPage from "@/pages/AchievementsPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MapPage />} />
        <Route path="/level/:id" element={<LevelPage />} />
        <Route path="/codex" element={<CodexPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
      </Routes>
    </Router>
  );
}
