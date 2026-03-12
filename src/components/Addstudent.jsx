import React, { useState } from "react";
import { useNavigate , Link } from "react-router-dom";
import API from "../api";

function Addstudent() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/students/add", {
        username,
        name,
        email,
        password,
      });

      alert("Student added successfully!");
      navigate("/teacher-dashboard");

    } catch (error) {
      console.log(error);
      alert("Error adding student");
    }
  };
   const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
<>
      <div className="sidebar">
        {(() => {
          const user = JSON.parse(localStorage.getItem("user")) || {};
          const display = user.name || user.username || "Admin";
          return (
            <div className="profile">
              <div className="avatar">{(display || "A").charAt(0).toUpperCase()}</div>
              <div className="profile-name">{display}</div>
            </div>
          );
        })()}
        <Link to="/teacher-dashboard">Dashboard</Link>
        <Link to="/mark-attendance">Mark Attendance</Link>
        <Link to="/add" className="active-link">Add-student</Link>
        <Link to="/students">Students</Link>
        <Link to="/leave-requests">Leave Request</Link>
        <a onClick={logout} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>


    <section className="form-section">
      <div className="card" style={{ width: '100%', maxWidth: 520 }}>
        <form onSubmit={handleSubmit}>
          <h2>Add New Student</h2>

        <label>Username:</label>
        <input
          type="text"
          placeholder="Enter student ID"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <label>Email:</label>
        <input
          type="email"
          placeholder="Enter student email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Name:</label>
        <input
          type="text"
          placeholder="Enter student name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label>Password:</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div style={{marginTop:12}}>
          <button type="submit" className="btn">Add Student</button>
        </div>
        </form>
      </div>
    </section></>
  );
}

export default Addstudent;
