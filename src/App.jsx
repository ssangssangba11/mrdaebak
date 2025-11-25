// src/App.jsx

import { BrowserRouter } from "react-router-dom";
import RoutesComponent from "./routes";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RoutesComponent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
