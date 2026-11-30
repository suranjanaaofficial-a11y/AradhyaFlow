
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000";

const statuses = [
  "Booking Confirmed",
  "Puja Started",
  "Puja Completed",
  "Video Available",
];

function App() {
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [showBookingForm, setShowBookingForm] = useState(false);

  const fetchData = async () => {
    try {
      setError("");

      const [bookingResponse, notificationResponse] = await Promise.all([
        fetch(`${API}/bookings`),
        fetch(`${API}/notifications`),
      ]);

      if (!bookingResponse.ok || !notificationResponse.ok) {
        throw new Error("Unable to fetch dashboard data.");
      }

      const bookingData = await bookingResponse.json();
      const notificationData = await notificationResponse.json();

      setBookings(bookingData.bookings || []);
      setNotifications(notificationData.notifications || []);
    } catch (err) {
      setError(err.message + " Please check whether your backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (booking, newStatus) => {
    if (booking.status === newStatus) return;

    try {
      setUpdatingId(booking.id);
      setError("");

      const response = await fetch(
        `${API}/bookings/${booking.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Status update failed.");
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "Booking Confirmed"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "Puja Completed"
  ).length;

  const startedCount = bookings.filter(
    (booking) => booking.status === "Puja Started"
  ).length;

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">ॐ</div>
          <div>
            <h2>AaradhyaFlow</h2>
            <span>PUJA MANAGEMENT</span>
          </div>
        </div>

        <p className="nav-heading">MENU</p>

        <nav>
          {["Overview", "Bookings", "Notifications"].map((tab) => (
            <button
              key={tab}
              className={`nav-item ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              <span>
                {tab === "Overview"
                  ? "▦"
                  : tab === "Bookings"
                  ? "▤"
                  : "♧"}
              </span>
              {tab}
              {tab === "Notifications" && (
                <small>{notifications.length}</small>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Admin</strong>
            <span>Administrator</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Dashboard / {activeTab}</p>
            <h1>{activeTab}</h1>
          </div>

          <button className="refresh-button" onClick={fetchData}>
            ↻ Refresh
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading your dashboard...</div>
        ) : (
          <>
            {activeTab === "Overview" && (
              <>
                <section className="welcome-banner">
                  <div>
                    <p>WELCOME TO AARADHYAFLOW</p>
                    <h2>Manage every puja, with care.</h2>
                    <span>
                      Track bookings and keep devotees informed at every step.
                    </span>
                  </div>
                  <div className="welcome-symbol">ॐ</div>
                </section>

                <section className="stats-grid">
                  <div className="stat-card">
                    <span>Total Bookings</span>
                    <h2>{bookings.length}</h2>
                    <p>All registered bookings</p>
                  </div>

                  <div className="stat-card">
                    <span>Confirmed Bookings</span>
                    <h2>{confirmedCount}</h2>
                    <p>Awaiting puja</p>
                  </div>

                  <div className="stat-card">
                    <span>Puja Started</span>
                    <h2>{startedCount}</h2>
                    <p>Currently in progress</p>
                  </div>

                  <div className="stat-card">
                    <span>Puja Completed</span>
                    <h2>{completedCount}</h2>
                    <p>Successfully completed</p>
                  </div>
                </section>

                <section className="content-card">
                  <div className="section-heading">
                    <div>
                      <h2>Recent Bookings</h2>
                      <p>Latest devotee booking details</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => setActiveTab("Bookings")}
                    >
                      View all →
                    </button>
                  </div>

                  <BookingTable
                    bookings={bookings.slice(0, 5)}
                    onUpdate={updateStatus}
                    updatingId={updatingId}
                    formatDate={formatDate}
                  />
                </section>

                <section className="content-card">
                  <div className="section-heading">
                    <div>
                      <h2>Recent Notifications</h2>
                      <p>Latest generated messages</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => setActiveTab("Notifications")}
                    >
                      View all →
                    </button>
                  </div>

                  <NotificationList
                    notifications={notifications.slice(0, 4)}
                    formatDateTime={formatDateTime}
                  />
                </section>
              </>
            )}

            {activeTab === "Bookings" && (
              <section className="content-card">
                <div className="section-heading">
                  <div>
                    <h2>All Bookings</h2>
                    <p>Manage devotee bookings and puja progress</p>
                  </div>
                  <div className="booking-actions">

                    <button
                      className="add-booking-button"
                      onClick={() => setShowBookingForm(true)}
                    >
                      + Add Booking
                    </button>
                  </div>
                  <span className="count-label">
                    {bookings.length} bookings
                  </span>
                </div>

                <BookingTable
                  bookings={bookings}
                  onUpdate={updateStatus}
                  updatingId={updatingId}
                  formatDate={formatDate}
                />
              </section>
            )}

            {activeTab === "Notifications" && (
              <section className="content-card">
                <div className="section-heading">
                  <div>
                    <h2>Notification History</h2>
                    <p>All automatically generated notifications</p>
                  </div>
                 
                </div>

                <NotificationList
                  notifications={notifications}
                  formatDateTime={formatDateTime}
                />
              </section>
            )}
          </>
        )}
        {showBookingForm && (
          <BookingForm
            onClose={() => setShowBookingForm(false)}
            onBookingAdded={fetchData}
          />
        )}
      </main>
    </div>
  );
}
function WorkflowTracker({ status }) {
  const stages = [
    "Booking Confirmed",
    "Puja Started",
    "Puja Completed",
    "Video Available",
  ];

  const currentIndex = stages.indexOf(status);

  return (
    <div className="workflow-tracker">
      {stages.map((stage, index) => (
        <div className="workflow-step" key={stage}>
          <div
            className={`workflow-circle ${
              index <= currentIndex ? "completed" : ""
            }`}
          >
            {index < currentIndex ? "✓" : index + 1}
          </div>

          <span className={index <= currentIndex ? "stage-active" : ""}>
            {stage}
          </span>

          {index !== stages.length - 1 && (
            <div
              className={`workflow-line ${
                index < currentIndex ? "line-active" : ""
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
function BookingTable({ bookings, onUpdate, updatingId, formatDate }) {
  if (bookings.length === 0) {
    return <p className="empty-state">No bookings found yet.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>BOOKING ID</th>
            <th>DEVOTEE</th>
            <th>PUJA</th>
            <th>PUJA DATE</th>
            <th>AMOUNT</th>
            <th>STATUS</th>
            <th>UPDATE STATUS</th>
          </tr>
        </thead>

        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td className="booking-id">{booking.booking_id}</td>
              <td>
                <strong>{booking.devotee_name}</strong>
                <span className="sub-text">{booking.devotee_email}</span>
              </td>
              <td>{booking.puja_name}</td>
              <td>{formatDate(booking.puja_date)}</td>
              <td>₹{booking.amount}</td>
              <td>
                <span
                  className={`status-badge ${booking.status
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}
                  >
                  {booking.status}
                </span>

                <WorkflowTracker status={booking.status} />
              </td>
              <td>
                <select
                  value={booking.status}
                  disabled={updatingId === booking.id}
                  onChange={(e) => onUpdate(booking, e.target.value)}
                >
                  {[
                    booking.status,
                    statuses[statuses.indexOf(booking.status) + 1],
                  ].filter(Boolean).map((status) => (
                    <option key={status} value={status}>
                    {status}
                    </option>
                  ))}
                </select>
                {updatingId === booking.id && (
                  <span className="updating-text">Updating...</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NotificationList({ notifications, formatDateTime }) {
  if (notifications.length === 0) {
    return <p className="empty-state">No notifications generated yet.</p>;
  }

  return (
    <div className="notification-list">
      {notifications.map((notification) => (
        <div className="notification-item" key={notification.id}>
          <div className="notification-icon">♧</div>

          <div className="notification-content">
            <div className="notification-top">
              <strong>
                {notification.bookings?.devotee_name || "Devotee"}
              </strong>
              <span>{formatDateTime(notification.created_at)}</span>
            </div>

            <p>{notification.message}</p>

            <div className="notification-meta">
              <span>WhatsApp · {notification.notification_status}</span>
              {notification.bookings?.booking_id && (
                <span>
                  Booking: {notification.bookings.booking_id}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
function BookingForm({ onClose, onBookingAdded }) {
  const [formData, setFormData] = useState({
    devotee_name: "",
    devotee_email: "",
    devotee_phone: "",
    puja_name: "",
    puja_date: "",
    amount: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("http://localhost:5000/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          amount: Number(formData.amount),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to create booking.");
      }

      onBookingAdded();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="booking-modal">
        <h2>Add New Booking</h2>
        <p>Enter the devotee and puja details.</p>

        <form onSubmit={handleSubmit}>
          <label>Devotee Name</label>
          <input
            name="devotee_name"
            value={formData.devotee_name}
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="devotee_email"
            value={formData.devotee_email}
            onChange={handleChange}
          />

          <label>Phone Number</label>
          <input
            name="devotee_phone"
            value={formData.devotee_phone}
            onChange={handleChange}
          />

          <label>Puja Name</label>
          <input
            name="puja_name"
            value={formData.puja_name}
            onChange={handleChange}
            required
          />

          <label>Puja Date</label>
          <input
            type="date"
            name="puja_date"
            value={formData.puja_date}
            onChange={handleChange}
            required
          />

          <label>Amount (₹)</label>
          <input
            type="number"
            name="amount"
            min="0"
            step="0.01"
            value={formData.amount}
            onChange={handleChange}
            required
          />

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Create Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
export default App;
