import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";

function StudentDashboard() {
  const [attendance, setAttendance] = useState([]);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const username = user?.name || user?.username || "Student";

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const res = await API.get(`/attendance/student/${user._id}`);
      console.log("[StudentDashboard] fetched attendance:", res.data);
      setAttendance(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load attendance data");
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // 🔥 FIXED: Correct status check
  const totalDays = attendance.length;
  const presentDays = attendance.filter((a) => a.status === "Present").length;
  const absentDays = totalDays - presentDays;
  const attendancePercent = totalDays
    ? Math.round((presentDays / totalDays) * 100)
    : 0;

  // 🔥 FIXED: Subject-wise summary
  const subjectSummary = attendance.reduce((acc, curr) => {
    if (!acc[curr.subject]) acc[curr.subject] = { p: 0, t: 0 };
    acc[curr.subject].t += 1;
    if (curr.status === "Present") acc[curr.subject].p += 1;
    return acc;
  }, {});

  return (
    <div className="fade">
      <div className="sidebar">
        <div className="profile">
          <div className="avatar">{(username || 'S').charAt(0).toUpperCase()}</div>
          <div className="profile-name">{username}</div>
        </div>
        <Link to="/dashboard" className="active-link">Dashboard</Link>
        <Link to="/leave">Apply Leave</Link>
        <Link to="/leaveu">Leave Updates</Link>
        <Link to="/bunk">Leave Calculator</Link>
        <a onClick={logout} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>

      <section className="dashboard student-dashboard">
        <div className="summary-card card">
          <div className="summary-header">
            <h3>📊 Overall Attendance</h3>
            <div className="summary-actions" style={{display:'flex',alignItems:'center',gap:'12px'}}>
              <div className="percent">{attendancePercent}%</div>
              <button className="btn small" onClick={fetchAttendance}>Refresh</button>
            </div>
          </div>

          <div className="summary-body">
            <div className="summary-item">
              <div className="label">Total Classes</div>
              <div className="value">{totalDays}</div>
            </div>
            <div className="summary-item">
              <div className="label">Present</div>
              <div className="value">{presentDays}</div>
            </div>
            <div className="summary-item">
              <div className="label">Absent</div>
              <div className="value">{absentDays}</div>
            </div>
          </div>

          <div className="summary-progress">
            <div className="progress-wrap">
              <div className="progress-bar" style={{ width: `${attendancePercent}%` }} />
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {Object.entries(subjectSummary).length > 0 ? (
            Object.entries(subjectSummary).map(([subject, data]) => {
              const percent = Math.round((data.p / data.t) * 100);
              const absent = data.t - data.p;

              return (
                <div key={subject} className="subject-card card">
                  <h4>{subject}</h4>
                  <div className="subject-stats">
                    <div><small>Total</small><div>{data.t}</div></div>
                    <div><small>Present</small><div>{data.p}</div></div>
                    <div><small>Absent</small><div>{absent}</div></div>
                  </div>
                  <div className="progress-wrap small">
                    <div className="progress-bar" style={{ width: `${percent}%` }} />
                  </div>
                  <div className="subject-percent">{percent}%</div>
                </div>
              );
            })
          ) : (
            <p className="muted">No attendance records yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default StudentDashboard;




