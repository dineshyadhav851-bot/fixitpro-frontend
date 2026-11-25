import React from 'react';

function Navbar({ role, setRole, activeTab, setActiveTab, bookingCount }) {
  const handleRoleSwitch = (newRole) => {
    setRole(newRole);
    setActiveTab(newRole === 'client' ? 'services' : 'dashboard');
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <h2>FixIt<span>Pro</span></h2>
      </div>

      <div className="nav-links">
        {role === 'client' ? (
          <>
            <button
              className={activeTab === 'services' ? 'active' : ''}
              onClick={() => setActiveTab('services')}
            >
              Book Services
            </button>
            <button
              className={activeTab === 'bookings' ? 'active' : ''}
              onClick={() => setActiveTab('bookings')}
            >
              My Bookings ({bookingCount})
            </button>
          </>
        ) : (
          <button className="active">Servicer Workspace</button>
        )}
      </div>

      <div className="role-switcher">
        <button
          className={role === 'client' ? 'role-btn active-role' : 'role-btn'}
          onClick={() => handleRoleSwitch('client')}
        >
          👤 Client Portal
        </button>
        <button
          className={role === 'servicer' ? 'role-btn active-role' : 'role-btn'}
          onClick={() => handleRoleSwitch('servicer')}
        >
          🛠️ Servicer Portal
        </button>
      </div>
    </nav>
  );
}

export default Navbar;