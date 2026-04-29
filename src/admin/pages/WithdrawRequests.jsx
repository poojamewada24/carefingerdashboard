import { useState, useEffect } from 'react';
import { 
  server_post_json, 
  all_withdraw_requests_endpoint, 
  approve_withdraw_request_endpoint 
} from '../services/Serviceconnection';

export default function WithdrawRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(''); // empty for all, or 'pending', 'completed', 'canceled'

  const fetchRequests = () => {
    setLoading(true);
    server_post_json(all_withdraw_requests_endpoint, {
      request_status: statusFilter || undefined,
      page: 1,
      limit: 100
    })
    .then((res) => {
      console.log("📥 Raw Withdraw Requests Data:", res.data.data);
      const data = res.data.data || [];
      setRequests(Array.isArray(data) ? data : []);
      setLoading(false);
    })
    .catch((error) => {
      console.error("Error fetching withdraw requests:", error);
      setRequests([]);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const handleAction = async (request, action) => {
    const actionText = action === 'approved' ? 'approve' : 'reject/cancel';
    const confirmAction = window.confirm(
      `Are you sure you want to ${actionText} the withdraw request for ${request.amount} for driver "${request.driver_id?.name || 'Unknown'}"?`
    );

    if (!confirmAction) return;

    try {
      const withdrawId = request._id || request.id;
      
      // Extraction logic: check populated object, then fallback to raw ID if available
      let driverId = null;
      if (request.driver_id && typeof request.driver_id === 'object') {
        driverId = request.driver_id._id || request.driver_id.id;
      } else if (typeof request.driver_id === 'string') {
        driverId = request.driver_id;
      }

      if (!withdrawId || !driverId || !action) {
        console.error("❌ Validation Failed Content:", request);
        alert(`Error: Cannot process this request.\n\nReason: Driver data is missing or invalid (driver_id is null).\n\nThis usually happens if the test request was created with a non-existent Driver ID via Postman.`);
        return;
      }

      const payload = {
        withdraw_id: withdrawId,
        driver_id: driverId,
        action: action, // 'approved' or 'canceled'
        transaction_id: action === 'approved' ? `TXN-${Date.now()}` : undefined
      };

      console.log("🚀 Sending Withdraw Action Payload:", payload);

      const response = await server_post_json(approve_withdraw_request_endpoint, payload);
      console.log("✅ Action Response:", response.data);

      alert(`Withdraw request ${action === 'approved' ? 'approved' : 'canceled'} successfully!`);
      fetchRequests();
    } catch (error) {
      console.error(`Error ${action} request:`, error);
      const errorMsg = error.response?.data?.message || error.message || "Unknown error";
      alert(`Failed to ${action} request.\n\nServer Response: ${errorMsg}`);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'completed': return 'status-badge active';
      case 'canceled': return 'status-badge inactive';
      case 'pending': return 'status-badge unverified';
      default: return 'status-badge';
    }
  };

  const SkeletonRow = () => (
    <tr className="skeleton-row">
      {Array(7).fill(0).map((_, i) => (
        <td key={i}><div className="skeleton skeleton-cell"></div></td>
      ))}
    </tr>
  );

  return (
    <div className="withdraw-requests-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Withdraw Requests</h2>
        <div className="filter-group" style={{ display: 'flex', gap: '10px' }}>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="canceled">Canceled</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Driver</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Request Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan="7">
                  <div className="empty-state">
                    <div className="empty-state-icon">💸</div>
                    <div className="empty-state-text">No withdraw requests found</div>
                  </div>
                </td>
              </tr>
            ) : (
              requests.map((request, index) => (
                <tr key={request._id}>
                  <td>{index + 1}</td>
                  <td>
                    <div style={{ fontWeight: '500' }}>{request.driver_id?.name || 'N/A'}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{request.driver_id?.phoneNumber || ''}</div>
                  </td>
                  <td style={{ fontWeight: '600', color: '#16a34a' }}>₹{request.amount}</td>
                  <td>{request.method ? request.method.replace('_', ' ').toUpperCase() : 'N/A'}</td>
                  <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={getStatusBadgeClass(request.request_status)}>
                      {request.request_status.charAt(0).toUpperCase() + request.request_status.slice(1)}
                    </span>
                  </td>
                  <td>
                    {request.request_status === 'pending' ? (
                      <div className="action-buttons">
                        <button 
                          className="btn-approve" 
                          onClick={() => handleAction(request, 'approved')}
                          title="Approve Withdraw"
                        >
                          ✓ Approve
                        </button>
                        <button 
                          className="btn-reject" 
                          onClick={() => handleAction(request, 'canceled')}
                          title="Reject Withdraw"
                        >
                          ✗ Reject
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>Processed</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
