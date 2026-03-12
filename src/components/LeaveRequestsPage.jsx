import React, { useEffect, useState } from "react";
import API from "../api";
import { Link, useNavigate } from "react-router-dom";
import LeaveRequests from "./LeaveReq";


function LeaveRequestsPage() {
  const [leaves, setLeaves] = useState([]);
  const navigate = useNavigate();

  const fetchLeaves = async () => {
    try {
      const res = await API.get("/leave"); // Make sure baseURL is correct
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch leave requests");
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleReview = async (id, status) => {
    try {
      await API.patch(`/leave/${id}/review`, { status });
      alert(`Leave ${status}!`);
      fetchLeaves(); // Refresh the list
    } catch (err) {
      console.error(err);
      alert("Failed to update leave status");
    }
  };
  
  const logout = () => {
    localStorage.clear();
    navigate("/");
  };
  return (
    <>
      <div className="sidebar">
        <div className="profile">
          <div className="avatar">{(JSON.parse(localStorage.getItem('user'))?.name || 'T').charAt(0).toUpperCase()}</div>
          <div className="profile-name">{JSON.parse(localStorage.getItem('user'))?.name || 'Teacher'}</div>
        </div>
        <Link to="/teacher-dashboard">Dashboard</Link>
        <Link to="/mark-attendance">Mark Attendance</Link>
        <Link to="/add">Add-student</Link>
        <Link to="/students">Students</Link>
        <Link to="/leave-requests" className="active-link">Leave Request</Link>
        <a onClick={logout} style={{marginTop:12,cursor:'pointer',padding:'8px 12px',borderRadius:8,display:'inline-block',color:'var(--text)'}}>Logout</a>
      </div>

      <section className="dashboard">
        <div className="card" style={{ width: '100%', maxWidth: '1100px' }}>
          <h3>📝 Student Leave Requests</h3>
          <LeaveRequests leaves={leaves} handleReview={handleReview} />
        </div>
      </section>
    </>
  );
}

export default LeaveRequestsPage;
