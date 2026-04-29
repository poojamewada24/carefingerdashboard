import { useState, useEffect } from 'react';
import { 
  server_post_json, 
  admin_get_services_endpoint, 
  create_service_endpoint, 
  admin_update_status_service_endpoint,
  get_all_cities
} from '../services/Serviceconnection';
import './Services.css';

export default function ServiceList() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    Name: '',
    Region: '',
    Service_type: '',
    base_fare: '',
    commision_rate: '',
    icon_url: ''
  });

  const [cities, setCities] = useState([]);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await server_post_json(admin_get_services_endpoint, {});
      setServices(res.data.data || []);
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCities = async () => {
    try {
      const res = await server_post_json(get_all_cities, {});
      console.log("Cities fetched for Service Management:", res.data.data);
      setCities(res.data.data || []);
    } catch (error) {
      console.error("Error fetching cities:", error);
    }
  };

  useEffect(() => {
    fetchServices();
    fetchCities();
  }, []);

  const handleToggleStatus = async (service_id) => {
    try {
      await server_post_json(admin_update_status_service_endpoint, { service_id });
      fetchServices();
    } catch (error) {
      console.error("Error toggling status:", error);
      alert("Failed to update status");
    }
  };

  const toggleRegion = (cityName) => {
    const currentRegions = (formData.Region || "").split(',').map(r => r.trim()).filter(r => r);
    let newRegions;
    if (currentRegions.includes(cityName)) {
      newRegions = currentRegions.filter(r => r !== cityName);
    } else {
      newRegions = [...currentRegions, cityName];
    }
    setFormData({ ...formData, Region: newRegions.join(', ') });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.Region) {
      alert("Please select at least one region.");
      return;
    }

    const payload = {
      ...formData,
      Region: formData.Region.split(',').map(r => r.trim()),
      base_fare: Number(formData.base_fare),
      commision_rate: Number(formData.commision_rate),
      service_id: editingService ? editingService.service_id : undefined
    };

    try {
      await server_post_json(create_service_endpoint, payload);
      setShowModal(false);
      setEditingService(null);
      resetForm();
      fetchServices();
      alert(editingService ? "Service updated!" : "Service created!");
    } catch (error) {
      console.error("Error saving service:", error);
      alert("Failed to save service");
    }
  };

  const resetForm = () => {
    setFormData({
      Name: '',
      Region: '',
      Service_type: '',
      base_fare: '',
      commision_rate: '',
      icon_url: ''
    });
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      Name: service.Name,
      Region: service.Region.join(', '),
      Service_type: service.Service_type,
      base_fare: service.base_fare,
      commision_rate: service.commision_rate,
      icon_url: service.icon_url || ''
    });
    setShowModal(true);
  };

  const SkeletonCard = () => (
    <div className="service-card skeleton-card">
      <div className="skeleton" style={{ height: '56px', width: '56px', borderRadius: '12px', marginBottom: '20px' }}></div>
      <div className="skeleton" style={{ height: '24px', width: '60%', marginBottom: '16px' }}></div>
      <div className="service-details">
        <div className="skeleton" style={{ height: '40px' }}></div>
        <div className="skeleton" style={{ height: '40px' }}></div>
      </div>
      <div className="skeleton" style={{ height: '40px', width: '100%', borderRadius: '8px' }}></div>
    </div>
  );

  return (
    <div className="services-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Service Management</h1>
          <p className="page-subtitle">Configure fleet services and rates</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setEditingService(null); setShowModal(true); }}>
          + Add New Service
        </button>
      </div>

      <div className="services-grid">
        {loading ? (
          Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : services.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="empty-state-icon">🚗</div>
            <div className="empty-state-text">No services found. Add your first service!</div>
          </div>
        ) : (
          services.map((service) => (
            <div key={service.service_id} className="service-card">
              <div className="service-icon-container">
                {service.icon_url ? (
                  <img src={service.icon_url} alt={service.Name} className="service-icon" />
                ) : (
                  <span style={{ fontSize: '24px' }}>🚕</span>
                )}
              </div>
              
              <div className="service-header">
                <div>
                  <h3 className="service-name">{service.Name}</h3>
                  <span className="service-type">{service.Service_type}</span>
                </div>
              </div>

              <div className="service-regions">
                {service.Region.map((r, idx) => (
                  <span key={idx} className="region-tag">{r}</span>
                ))}
              </div>

              <div className="service-details">
                <div className="detail-item">
                  <span className="detail-label">Base Fare</span>
                  <span className="detail-value">₹{service.base_fare}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Commission</span>
                  <span className="detail-value">{service.commision_rate}%</span>
                </div>
              </div>

              <div className="service-actions">
                <button 
                  className={`btn-toggle ${service.available ? 'active' : 'inactive'}`}
                  onClick={() => handleToggleStatus(service.service_id)}
                >
                  {service.available ? '✓ Active' : '✗ Inactive'}
                </button>
                <button className="btn-edit" onClick={() => handleEdit(service)} title="Edit Service">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">{editingService ? 'Edit Service' : 'Add New Service'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Service Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.Name} 
                  onChange={(e) => setFormData({...formData, Name: e.target.value})}
                  placeholder="e.g. Mini, Prime Sedan"
                  required 
                />
              </div>
              <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Service Type</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.Service_type} 
                    onChange={(e) => setFormData({...formData, Service_type: e.target.value})}
                    placeholder="e.g. daily, outstation"
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Base Fare (₹)</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={formData.base_fare} 
                    onChange={(e) => setFormData({...formData, base_fare: e.target.value})}
                    required 
                  />
                </div>
              </div>
              <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Commission (%)</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={formData.commision_rate} 
                    onChange={(e) => setFormData({...formData, commision_rate: e.target.value})}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Icon URL</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.icon_url} 
                    onChange={(e) => setFormData({...formData, icon_url: e.target.value})}
                    placeholder="https://..."
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Available Regions (Select Cities)</label>
                
                {/* Traditional Dropdown */}
                <select 
                  className="form-input" 
                  style={{ marginBottom: '12px' }}
                  onChange={(e) => {
                    if (e.target.value) {
                      toggleRegion(e.target.value);
                      e.target.value = ""; // Reset dropdown
                    }
                  }}
                >
                  <option value="">-- Add a Region --</option>
                  {cities.map((city) => (
                    <option key={city._id || city.city_id} value={city.cityName}>
                      {city.cityName}
                    </option>
                  ))}
                </select>

                <div className="regions-selection-container" style={{ minHeight: '60px' }}>
                  {cities.length === 0 ? (
                    <span className="no-cities-notice">Please add cities in City List first.</span>
                  ) : (
                    cities.map((city) => {
                      const cityName = city.cityName;
                      const isSelected = (formData.Region || "").split(',').map(r => r.trim()).includes(cityName);
                      return (
                        <div 
                          key={city._id || city.city_id} 
                          className={`city-chip ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleRegion(cityName)}
                        >
                          {cityName}
                          {isSelected && <span style={{ marginLeft: '6px' }}>✓</span>}
                        </div>
                      );
                    })
                  )}
                </div>
                {formData.Region && (
                  <div style={{ marginTop: '8px', fontSize: '0.8rem', color: '#64748b' }}>
                    Selected: <strong>{formData.Region}</strong>
                  </div>
                )}
              </div>
              <div className="modal-actions" style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)} style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingService ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
