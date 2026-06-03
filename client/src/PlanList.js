import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function PlanList() {
  const [plans, setPlans] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const url = selectedTag 
      ? `http://localhost:5000/api/plans?tag=${selectedTag}` 
      : 'http://localhost:5000/api/plans';
    
    axios.get(url, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setPlans(res.data))
    .catch(err => {
      console.error("Fetch Error:", err);
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        localStorage.removeItem('token');
        window.location.reload();
      }
    });
  }, [selectedTag]);

  const deletePlan = async (id) => {
  const token = localStorage.getItem('token');
  
  try {
    await axios.delete(`http://localhost:5000/api/plans/${id}`, {
      headers: { 
        'Authorization': `Bearer ${token}`
      }
    });
    alert("Plan deleted successfully!");
    window.location.reload(); 
  } catch (error) {
    console.error("Delete Error details:", error.response?.data);
    alert("Delete failed! Check the console (F12) for details.");
  }
};

  return (
    <div>
      <h3>Mail Plan List</h3>
      <label>Filter by Tag: </label>
      <select onChange={(e) => setSelectedTag(e.target.value)}>
        <option value="">All Plans</option>
        <option value="marketing">Marketing</option>
        <option value="newsletter">Newsletter</option>
      </select>

      <table border="1" style={{ marginTop: '10px', width: '100%' }}>
        <thead>
          <tr>
            <th>Plan Name</th>
            <th>Subject</th>
            <th>Schedule</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {plans.map(plan => (
            <tr key={plan.id}>
              <td>{plan.plan_name}</td>
              <td>{plan.subject}</td>
              <td>{plan.scheduled_time ? new Date(plan.scheduled_time).toLocaleString() : 'N/A'}</td>
              <td>{plan.status}</td>
              <td>
                <button onClick={() => deletePlan(plan.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}