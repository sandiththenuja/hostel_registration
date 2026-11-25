import { Route, Routes } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import ViewRegistration from "./pages/ViewRegistration";
import ViewDetails from "./pages/ViewDetails";
import Error from "./pages/Error";

function App() {

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50">
      <Routes>
        <Route path='/' element={<RegisterPage />} />
        <Route path='/view' element={<ViewDetails />} />
        <Route path='/view/registration-details' element={<ViewRegistration />} />
        <Route path='/*' element={<Error />} />
      </Routes>
    </div>
  );
}

export default App;