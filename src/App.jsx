import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginForm from "./components/LoginForm";
import StudentDashboard from "./components/StudentDashboard";
import LeaveForm from "./components/LeaveForm";
import BunkCalculator from "./components/BunkCalculator";
import TeacherDashboard from "./components/TeacherDashboard";
import MarkAttendance from "./components/MarkAttendanceClean";
import Addstudent from "./components/Addstudent";
import Students from "./components/findStudent";
import LeaveRequests from "./components/LeaveReq";
import LeaveRequestsPage from "./components/LeaveRequestsPage";
import StudentLeaves from "./components/StudentLeaves";




import "./style.css";

function App() {
  return (
    <Router>
      <div className="fade">
        <Routes>
          <Route path="/" element={<LoginForm />} />
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/leave" element={<LeaveForm />} />
          <Route path="/bunk" element={<BunkCalculator />} />
          <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
          <Route path="/mark-attendance" element={<MarkAttendance />} />
          <Route path="/add" element={<Addstudent />} />
          <Route path="/students" element={<Students />} />
          {/* <Route path="leave-requests" element={<LeaveRequests />} /> */}
          <Route path="/leave-requests" element={<LeaveRequestsPage />} />
          <Route path="/leaveu" element={<StudentLeaves />} />

        </Routes>
      </div>
    </Router>
  );
}

export default App;
