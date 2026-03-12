import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

function Students() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const res = await API.get("/students");
      setStudents(res.data);
    } catch (error) {
      console.log(error);
    }
  };
  const navigate = useNavigate();
  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <>
      <div className="sidebar">
        {(() => {
          const user = JSON.parse(localStorage.getItem("user")) || {};
          const display = user.name || user.username || "Teacher";
          return (
            <div className="profile">
              <div className="avatar">{(display || "T").charAt(0).toUpperCase()}</div>
              <div className="profile-name">{display}</div>
            </div>
          );
        })()}
        <Link to="/teacher-dashboard">Dashboard</Link>
        <Link to="/mark-attendance">Mark Attendance</Link>
        <Link to="/add">Add-student</Link>
        <Link to="/students" className="active-link">Students</Link>
        <Link to="/leave-requests">Leave Request</Link>
        <a onClick={logout} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>

      <section className="dashboard">
        <div className="card" style={{ width: '100%', maxWidth: '1100px' }}>
          <h3>All Students</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="leave-table" style={{ width: '100%' }} cellPadding={10}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td>
                    <td>{s.username}</td>
                    <td>{s.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}

export default Students;
