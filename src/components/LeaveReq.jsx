import React from "react";

function LeaveRequests({ leaves, handleReview }) {
  if (!leaves || leaves.length === 0) return <p>No leave requests yet.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table className="leave-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>From</th>
            <th>To</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map((leave) => (
            <tr key={leave._id}>
              <td>{leave.student?.name || leave.student?.username}</td>
              <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
              <td>{new Date(leave.toDate).toLocaleDateString()}</td>
              <td>{leave.reason}</td>
              <td
                style={{
                  color:
                    leave.status === "approved"
                      ? "#28a745"
                      : leave.status === "rejected"
                      ? "#dc3545"
                      : "#ff9800",
                  fontWeight: 600,
                  textTransform: "capitalize",
                }}
              >
                {leave.status}
              </td>
              <td>
                {leave.status === "pending" ? (
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      justifyContent: "center",
                    }}
                  >
                    <button
                      className="btn-approve"
                      onClick={() => handleReview(leave._id, "approved")}
                    >
                      ✅ Approve
                    </button>
                    <button
                      className="btn-reject"
                      onClick={() => handleReview(leave._id, "rejected")}
                    >
                      ❌ Reject
                    </button>
                  </div>
                ) : (
                  <span>
                    {leave.status === "approved" ? "✅ Approved" : "❌ Rejected"}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LeaveRequests;
