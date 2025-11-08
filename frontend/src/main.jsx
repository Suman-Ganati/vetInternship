import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { LoadScript } from "@react-google-maps/api";
import App from "./App";
import "./config/axios";
import "./index.css";

// ✅ Include BOTH 'places' and 'marker' libraries
const libraries = ["places", "marker"];

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LoadScript
          googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
          libraries={libraries}
        >
          <App />
          <Toaster position="top-right" />
        </LoadScript>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
