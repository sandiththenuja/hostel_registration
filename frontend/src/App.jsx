import { Route, Routes } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import ViewRegistration from "./pages/ViewRegistration";

function App() {

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50">
      <Routes>
        <Route path='/' element={<RegisterPage />} />
        <Route path='/view' element={<ViewRegistration />} />
      </Routes>
    </div>
  );
}

export default App;