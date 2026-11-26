import { Route, Routes } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import ViewRegistration from "./pages/ViewRegistration";
import ViewDetails from "./pages/ViewDetails";
import Error from "./pages/Error";
import LoginPage from "./pages/LoginPage";
import RegisterUserPage from "./pages/RegisterUserPage";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        {/* <Route path="/signup" element={<RegisterUserPage />} /> */}

        <Route path='/' element={<RegisterPage />} />
        <Route path='/view' element={<ViewDetails />} />

        <Route path='/view/registration-details' element={
          <ProtectedRoute>
            <ViewRegistration />
          </ProtectedRoute>} 
        />
        <Route path='/*' element={<Error />} />
      </Routes>
    </div>
  );
}

export default App;