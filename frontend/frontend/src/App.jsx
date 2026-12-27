
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Activity, Package, Search, RefreshCw,
  CheckCircle, AlertCircle, Truck, Languages
} from "lucide-react";
import "./App.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

function App() {
  const [ndrs, setNdrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("open");

  const fetchNdrs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API}/api/ndrs`, {
        params: { status }
      });

      setNdrs(response.data.ndrs || []);
    } catch (err) {
      setError(
        "Unable to load records. Please check the backend connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNdrs();
  }, [status]);

  const getShipmentAwb = (ndr) => {
    let awb = String(ndr.awb || "");

    if (ndr.ndr_id && awb.endsWith(ndr.ndr_id)) {
      awb = awb.slice(0, -ndr.ndr_id.length);
    }

    return awb || "—";
  };

  const filteredNdrs = useMemo(() => {
    const value = search.toLowerCase();

    return ndrs.filter((ndr) =>
      [
        ndr.awb,
        ndr.ndr_id,
        ndr.brand,
        ndr.reason_code,
        ndr.customer?.name,
        ndr.address?.city
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(value))
    );
  }, [ndrs, search]);

  const stats = [
    {
      label: "Total NDR Records",
      value: ndrs.length,
      icon: Package
    },
    {
      label: "Filtered Records",
      value: filteredNdrs.length,
      icon: Search
    },
    {
      label: "COD Shipments",
      value: ndrs.filter(n => n.payment_mode === "COD").length,
      icon: Truck
    },
    {
      label: "Languages",
      value: new Set(
        ndrs.map(n => n.customer?.preferred_language).filter(Boolean)
      ).size,
      icon: Languages
    }
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Activity size={24} /></div>
          <div>
            <h2>Dellivery</h2>
            <span>NDR Rescue</span>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <div className="nav-item active">
          <Package size={19} /> NDR Dashboard
        </div>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            System connected
          </div>
          <p>Delivery Recovery Platform</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">OPERATIONS / OVERVIEW</p>
            <h1>NDR Dashboard</h1>
            <p className="subtitle">
              Monitor failed deliveries and customer recovery records.
            </p>
          </div>

          <button className="refresh-btn" onClick={fetchNdrs}>
            <RefreshCw size={16} /> Refresh records
          </button>
        </header>

        <section className="stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.label}>
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <Icon size={20} />
                </div>
                <h2>
                  {loading ? "..." : stat.value.toLocaleString()}
                </h2>
              </div>
            );
          })}
        </section>

        <section className="records-section">
          <div className="section-heading">
            <div>
              <h2>Delivery exceptions</h2>
              <p>Customer shipments requiring delivery recovery.</p>
            </div>

            <div className="record-count">
              {filteredNdrs.length.toLocaleString()} records
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder="Search AWB, customer, brand or reason..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="open">Open NDRs</option>
              <option value="closed">Closed NDRs</option>
            </select>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={18} />
              {error}
              <button onClick={fetchNdrs}>Try again</button>
            </div>
          )}

          {loading ? (
            <div className="empty-state">Loading delivery records...</div>
          ) : !error && filteredNdrs.length === 0 ? (
            <div className="empty-state">
              No matching NDR records found.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>SHIPMENT / AWB</th>
                    <th>CUSTOMER</th>
                    <th>BRAND</th>
                    <th>FAILURE REASON</th>
                    <th>ATTEMPT</th>
                    <th>PAYMENT</th>
                    <th>LOCATION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredNdrs.map((ndr, index) => (
                    <tr key={ndr.ndr_id || ndr.awb || index}>
                      <td>
                        <strong>{getShipmentAwb(ndr)}</strong>
                        <span className="secondary">
                          NDR ID: {ndr.ndr_id || "Not available"}
                        </span>
                      </td>

                      <td>{ndr.customer?.name || "Not available"}</td>
                      <td>{ndr.brand || "Not available"}</td>

                      <td>
                        <span className="reason-badge">
                          {ndr.reason_code || "Not available"}
                        </span>
                      </td>

                      <td>{ndr.attempt_no ?? "Not available"}</td>

                      <td>
                        <span className="payment-badge">
                          {ndr.payment_mode || "Not available"}
                        </span>
                      </td>

                      <td>{ndr.address?.city || "Not available"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          <CheckCircle size={15} />
          Connected to Mock TMS API
          <span>Dellivery NDR Rescue · 2026</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
