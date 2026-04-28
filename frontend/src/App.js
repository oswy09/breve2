import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { Toaster } from "sonner";
import Header from "@/components/Header";
import Protected from "@/components/Protected";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Ranking from "@/pages/Ranking";
import Resultados from "@/pages/Resultados";
import Admin from "@/pages/Admin";

function Shell({ children }) {
  return (
    <div className="App min-h-screen">
      <Header />
      {children}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          theme="dark"
          richColors
          toastOptions={{
            className: "font-body",
            style: {
              background: "rgba(10, 5, 20, 0.95)",
              border: "1px solid rgba(139, 92, 246, 0.25)",
              color: "#fff",
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={<Protected><Shell><Dashboard /></Shell></Protected>}
          />
          <Route
            path="/ranking"
            element={<Protected><Shell><Ranking /></Shell></Protected>}
          />
          <Route
            path="/resultados"
            element={<Protected><Shell><Resultados /></Shell></Protected>}
          />
          <Route
            path="/admin"
            element={<Protected adminOnly><Shell><Admin /></Shell></Protected>}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
