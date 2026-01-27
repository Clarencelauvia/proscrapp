import { BrowserRouter, Routes, Route } from "react-router-dom"
import Register from "./pages/signup";
import Login from "./pages/login";
import ProsAppTable from "./pages/timetable";



function App() {
  return(
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<Register/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/timetable" element={<ProsAppTable/>} />



    </Routes>
    </BrowserRouter>

  );
}
export default App;