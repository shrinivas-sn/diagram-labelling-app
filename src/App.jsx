import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import TeacherLogin from './pages/TeacherLogin'
import TeacherDashboard from './pages/TeacherDashboard'
import TeacherEditorPage from './pages/TeacherEditorPage'
import StudentJoin from './pages/StudentJoin'
import StudentPlay from './pages/StudentPlay'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Portal landing role-choice */}
        <Route path="/" element={<Home />} />
        
        {/* Teacher Workspace Routes */}
        <Route path="/teacher/login" element={<TeacherLogin />} />
        <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
        <Route path="/teacher/create" element={<TeacherEditorPage />} />
        <Route path="/teacher/edit/:id" element={<TeacherEditorPage />} />
        
        {/* Student Smartboard Play Arena */}
        <Route path="/student/join" element={<StudentJoin />} />
        <Route path="/student/:activityCode" element={<StudentPlay />} />
        
        {/* Fallback redirection */}
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
