import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Profile.css'; 

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  if (!user) {
    return <div className="loading-spinner"></div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        {user.googleImg && (
          <img
            src={user.googleImg}
            alt="Profile"
            className="profile-picture"
          />
        )}
        <h2>Welcome, {user.displayName}!</h2>
      </div>
      <div className="profile-details">
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        {/* <p>
          <strong>Account Type:</strong> {user.provider}
        </p> */}
      </div>
      <button className="btn btn-danger" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default ProfilePage;