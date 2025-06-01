import React from 'react';
import plannerVideo from './videos/planner-video.mp4';

function Home() {
    return (
      <div className="page">
        <h1>Welcome to Your Personal Planner ✨</h1>
        <p>
          Manage your tasks, set daily reminders, and capture your thoughts in your personal diary. Boost your productivity and stay organized every day!
        </p>
        <video 
           src={plannerVideo} 
           autoPlay 
           loop 
           muted 
           style={{ 
             width: '300px', // fixed width
             height: 'auto', // maintain aspect ratio
             borderRadius: '10px', 
             marginTop: '20px', 
             boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)' 
  }}
/>

      </div>
    );
  }
  
  export default Home;
  
