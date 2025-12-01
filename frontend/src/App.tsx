import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home.tsx";
import Chat from "./pages/Chat.tsx";
import Intro from "./pages/Intro.tsx";

function App() {
  return (
    <Routes>
        <Route path="/" element={<Intro />} />
      <Route path="/home" element={<Home />} />
      <Route path="/chat" element={<Chat />} />
    </Routes>
  );
}
export default App;
