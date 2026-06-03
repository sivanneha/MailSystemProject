import React, { useState } from 'react';
import ReactFlow from 'reactflow';
import 'reactflow/dist/style.css';
import axios from 'axios';
import PlanList from './PlanList';
import Login from './Login'; 

export default function App() {

  const [token, setToken] = useState(localStorage.getItem('token'));

  const onNodeClick = (event, node) => {
  console.log('Node clicked:', node);
  alert('Mail Node clicked! Advanced configuration settings will be available here soon.');
  };

  if (!token) {
    return <Login setToken={setToken} />;
  }

  const initialNodes = [
    { id: '1', data: { label: 'Mail Node: Configuration coming soon!' }, position: { x: 250, y: 100 } }
  ];

  const saveMailPlan = async () => {
    const planData = {
      plan_name: "Test Plan",
      subject: "Hello from MVP",
      message: "This is a test message.",
      recipient_email: "test@example.com",
      scheduled_time: new Date()
    };
    
    await axios.post('http://localhost:5000/api/plans', planData, {
        headers: { Authorization: `Bearer ${token}` }
    });
    alert("Mail Plan Saved!");
    window.location.reload();
  };

  return (
    <div style={{ height: '90vh', width: '100%' }}>
      <button onClick={() => { localStorage.removeItem('token'); setToken(null); }}>
        Logout
      </button>
      <h2>Mail Plan Builder</h2>
      <button onClick={saveMailPlan}>Save Mail Plan</button>
      <div style={{ height: '40vh' }}>
        <ReactFlow nodes={initialNodes}
         onNodeClick={onNodeClick} />
      </div>
      <hr />
      <PlanList />
    </div>
  );
}