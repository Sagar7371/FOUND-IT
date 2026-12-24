import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import SplashScreen from "./components/SplashScreen";
import { FeatureProvider } from "./context/FeatureContext";
import FindItAssistant from "./components/FindItAssistant";
import SavedItems from "./pages/SavedItems";
import Inbox from "./pages/Inbox";
import Conversation from "./pages/Conversation";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Explore from "./pages/Explore";
import CreateReport from "./pages/CreateReport";
import ItemDetails from "./pages/ItemDetails";
import NotFound from "./pages/NotFound";

function AppLayout() {
  return (
    <>
      <SplashScreen />
      <FindItAssistant />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/items/:id" element={<ItemDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/saved" element={<SavedItems />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/messages/:id" element={<Conversation />} />
          <Route path="/dashboard/create-report" element={<CreateReport />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FeatureProvider>
          <AppLayout />
        </FeatureProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
