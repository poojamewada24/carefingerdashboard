/* ProfileSettings.jsx */
import { useState, useEffect } from 'react';
import { retrieveData, storeData } from '../services/LocalConnection';
import { 
  server_post_json, 
  server_post_data, 
  get_admin_profile_endpoint, 
  save_admin_profile_endpoint 
} from '../services/Serviceconnection';
import './ProfileSettings.css';

export default function ProfileSettings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Form States
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    contact: '',
    address: '',
    profileImg: null,
    profilePreview: null
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [emailData, setEmailData] = useState({
    currentEmail: '',
    newEmail: '',
    otp: ''
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const res = await server_post_json(get_admin_profile_endpoint, {});
      if (res.data.success) {
        const data = res.data.data; // Backend returns wrapped in 'data'
        setProfileData({
          firstName: data.first_name || '',
          lastName: data.last_name || '',
          username: data.username || '',
          email: data.email || '',
          contact: data.phoneNumber || '',
          address: data.address || '',
          profileImg: null,
          profilePreview: data.profilePicture || null
        });
        setEmailData(prev => ({ ...prev, currentEmail: data.email }));
        
        // Sync local storage
        storeData("lobo_admin_email", data.email);
        storeData("lobo_admin_username", data.username);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileData({
        ...profileData,
        profileImg: file,
        profilePreview: URL.createObjectURL(file)
      });
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('first_name', profileData.firstName);
      formData.append('last_name', profileData.lastName);
      formData.append('username', profileData.username);
      formData.append('phoneNumber', profileData.contact);
      formData.append('address', profileData.address);
      
      if (profileData.profileImg) {
        formData.append('profile_image', profileData.profileImg);
      }

      const res = await server_post_data(save_admin_profile_endpoint, formData);
      if (res.data.success) {
        alert('Profile updated successfully!');
        fetchProfileData(); // Reload data
      } else {
        alert(res.data.message || 'Update failed');
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert('Error updating profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Password updated successfully! (Simulation)');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }, 1000);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <form onSubmit={handleProfileUpdate} className="profile-grid">
            <div className="avatar-section">
              <div className="avatar-container">
                <img 
                  src={profileData.profilePreview || "https://ui-avatars.com/api/?name=Admin&background=1976d2&color=fff"} 
                  alt="Profile" 
                />
              </div>
              <span className="role-badge">Admin</span>
              <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '8px' }}>
                Profile Image
              </p>
            </div>

            <div className="settings-form-grid">
              <div className="form-group">
                <label className="form-label">First Name <span className="required">*</span></label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profileData.firstName}
                  onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name <span className="required">*</span></label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profileData.lastName}
                  onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Username <span className="required">*</span></label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profileData.username}
                  onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email <span className="required">*</span></label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={profileData.email}
                  disabled 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Number <span className="required">*</span></label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profileData.contact}
                  onChange={(e) => setProfileData({...profileData, contact: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Choose Profile Image</label>
                <div className="file-upload-wrapper">
                  <div className="file-upload-input">
                    {profileData.profileImg ? profileData.profileImg.name : "No file chosen"}
                  </div>
                  <label className="file-upload-btn">
                    Browse
                    <input type="file" hidden onChange={handleFileChange} accept="image/*" />
                  </label>
                </div>
              </div>
              <div className="form-group full-width">
                <label className="form-label">Address</label>
                <textarea 
                  className="form-input" 
                  value={profileData.address}
                  onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                  placeholder="Enter full address..."
                ></textarea>
              </div>
              <div className="form-actions full-width">
                <button type="submit" className="btn-update" disabled={loading}>
                  {loading ? 'Updating...' : 'Update'}
                </button>
              </div>
            </div>
          </form>
        );

      case 'password':
        return (
          <form onSubmit={handlePasswordUpdate} style={{ maxWidth: '500px' }}>
            <div className="form-group">
              <label className="form-label">Current Password <span className="required">*</span></label>
              <div className="password-input-container">
                <input 
                  type={showPassword.current ? "text" : "password"} 
                  className="form-input" 
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle-btn"
                  onClick={() => setShowPassword({...showPassword, current: !showPassword.current})}
                >
                  {showPassword.current ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">New Password <span className="required">*</span></label>
              <div className="password-input-container">
                <input 
                  type={showPassword.new ? "text" : "password"} 
                  className="form-input" 
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle-btn"
                  onClick={() => setShowPassword({...showPassword, new: !showPassword.new})}
                >
                  {showPassword.new ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password <span className="required">*</span></label>
              <div className="password-input-container">
                <input 
                  type={showPassword.confirm ? "text" : "password"} 
                  className="form-input" 
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle-btn"
                  onClick={() => setShowPassword({...showPassword, confirm: !showPassword.confirm})}
                >
                  {showPassword.confirm ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-update" disabled={loading}>
                {loading ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </form>
        );

      case 'email':
        return (
          <div style={{ maxWidth: '500px' }}>
            <div className="form-group">
              <label className="form-label">Current Email</label>
              <input type="email" className="form-input" value={emailData.currentEmail} disabled />
            </div>
            <div className="form-group">
              <label className="form-label">New Email <span className="required">*</span></label>
              <input 
                type="email" 
                className="form-input" 
                value={emailData.newEmail}
                onChange={(e) => setEmailData({...emailData, newEmail: e.target.value})}
                placeholder="Enter new email..."
              />
            </div>
            <div className="form-actions">
              <button className="btn-update" onClick={() => alert('OTP sent to ' + emailData.newEmail)}>
                Verify & Change
              </button>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 className="page-title">Setting</h1>
        <p className="page-subtitle">Manage your account and profile details</p>
      </div>

      <div className="settings-card">
        <div className="settings-tabs">
          <button 
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button 
            className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
          >
            Change Password
          </button>
          <button 
            className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
            onClick={() => setActiveTab('email')}
          >
            Change Email
          </button>
        </div>

        <div className="tab-content">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}
