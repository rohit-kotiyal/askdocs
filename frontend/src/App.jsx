import { Navigate, Route, Routes } from "react-router-dom";
import {getToken} from "./api";
import Login from "./pages/Login";


function Protected({children}){
  return getToken() ? children : <Navigate to="/login" replace />
}

export default function App(){
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/documents"
        element={<Protected><h1 className="p-6 text-2xl">Documents (coming next)</h1></Protected>}
      />
      <Route path="*" element={<Navigate to="/documents" replace />} />
    </Routes>
  );
}