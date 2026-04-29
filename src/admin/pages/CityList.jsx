import { useEffect, useState } from "react";
import { 
  server_post_json, 
  get_all_cities, 
  delete_city_endpoint, 
  update_city_status_endpoint,
  create_city_endpoint 
} from "../services/Serviceconnection";
import './Cities.css';

export default function CityList() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    cityName: '',
    state: '',
    pincodes: '',
    lat: '',
    lng: ''
  });

  const fetchCities = () => {
    setLoading(true);
    server_post_json(get_all_cities, {})
      .then((res) => {
        const cityData = res.data.data || [];
        setCities(Array.isArray(cityData) ? cityData : []);
      })
      .catch((error) => {
        console.error("Error fetching cities:", error);
        setCities([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCities();
  }, []);

  const handleCreateCity = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        cityName: formData.cityName,
        state: formData.state,
        pincode: formData.pincodes.split(',').map(p => p.trim()).filter(p => p),
        location: {
          type: "Point",
          coordinates: [Number(formData.lng), Number(formData.lat)]
        },
        status: 'c'
      };
      
      const res = await server_post_json(create_city_endpoint, payload);
      alert(res.data.message || "City created successfully!");
      setShowModal(false);
      setFormData({ cityName: '', state: '', pincodes: '', lat: '', lng: '' });
      fetchCities();
    } catch (error) {
      console.error("Error creating city:", error);
      alert("Failed to create city: " + (error.response?.data?.error || "Check your data"));
    }
  };

  const handleDelete = (city) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${city.cityName}"?`
    );
    
    if (confirmDelete) {
      server_post_json(delete_city_endpoint, { city_id: city.city_id || city._id })
        .then((res) => {
          alert("City deleted successfully!");
          fetchCities();
        })
        .catch((error) => {
          console.error("Error deleting city:", error);
          alert("Failed to delete city.");
        });
    }
  };

  const handleStatusToggle = (city) => {
    const newStatus = city.status === 'c' ? 'd' : 'c';
    server_post_json(update_city_status_endpoint, {
      city_id: city.city_id || city._id,
      status: newStatus
    })
      .then(() => fetchCities())
      .catch((error) => {
        console.error("Error updating status:", error);
        alert("Failed to update status.");
      });
  };

  return (
    <div className="cities-page">
      <div className="city-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>City Management</h1>
          <p className="page-subtitle" style={{ margin: '5px 0 0 0', color: '#64748b' }}>Manage cities and service availability</p>
        </div>
        <button className="btn-add-city" onClick={() => setShowModal(true)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add New City
        </button>
      </div>

      <div className="cities-table-card table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>City Name</th>
              <th>State</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i} className="skeleton-row">
                  <td colSpan="5"><div className="skeleton" style={{ height: '40px', margin: '5px 0' }}></div></td>
                </tr>
              ))
            ) : cities.length === 0 ? (
              <tr>
                <td colSpan="5">
                  <div className="empty-state">
                    <div className="empty-state-icon">🏙️</div>
                    <div className="empty-state-text">No cities found</div>
                  </div>
                </td>
              </tr>
            ) : (
              cities.map((city, index) => (
                <tr key={city.city_id || city._id || index}>
                  <td>{index + 1}</td>
                  <td style={{ fontWeight: 600 }}>{city.cityName}</td>
                  <td>{city.state}</td>
                  <td>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={city.status === 'c'}
                        onChange={() => handleStatusToggle(city)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </td>
                  <td>
                    <button 
                      className="btn-delete" 
                      onClick={() => handleDelete(city)}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#ef4444' }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">Add New City</h2>
            <form onSubmit={handleCreateCity}>
              <div className="form-group">
                <label className="form-label">City Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.cityName}
                  onChange={(e) => setFormData({...formData, cityName: e.target.value})}
                  placeholder="e.g. Indore"
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  placeholder="e.g. Madhya Pradesh"
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Pincodes (Comma separated)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.pincodes}
                  onChange={(e) => setFormData({...formData, pincodes: e.target.value})}
                  placeholder="e.g. 452001, 452002"
                  required 
                />
              </div>
              <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Latitude</label>
                  <input 
                    type="number" 
                    step="any"
                    className="form-input" 
                    value={formData.lat}
                    onChange={(e) => setFormData({...formData, lat: e.target.value})}
                    placeholder="e.g. 22.7196"
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Longitude</label>
                  <input 
                    type="number" 
                    step="any"
                    className="form-input" 
                    value={formData.lng}
                    onChange={(e) => setFormData({...formData, lng: e.target.value})}
                    placeholder="e.g. 75.8577"
                    required 
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Create City
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
