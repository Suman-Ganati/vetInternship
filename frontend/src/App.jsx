import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import PostFood from "./pages/PostFood";
import FindFood from "./pages/FindFood";
import FoodDetails from "./pages/FoodDetails";
import MyListings from "./pages/MyListings";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import Chat from "./pages/Chat";
import Notifications from "./pages/Notifications";

// Private Route Component
const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">Loading...</div>
    );

  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== "admin")
    return <Navigate to="/dashboard" />;

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="post-food" element={<PrivateRoute><PostFood /></PrivateRoute>} />
        <Route path="find-food" element={<PrivateRoute><FindFood /></PrivateRoute>} />
        <Route path="food/:id" element={<PrivateRoute><FoodDetails /></PrivateRoute>} />
        <Route path="my-listings" element={<PrivateRoute><MyListings /></PrivateRoute>} />
        <Route path="profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="chat/:id" element={<PrivateRoute><Chat /></PrivateRoute>} />
        <Route path="admin" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
        <Route path="notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
      </Route>
    </Routes>
  );
}

export default App;
