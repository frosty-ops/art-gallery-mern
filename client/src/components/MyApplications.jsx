import { useState, useEffect } from "react";
import api, { getErrorMessage } from "../api";
import { formatDate } from "../utils";

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/applications/mine");
        setApplications(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div>
      <h2 className="section-title">My applications</h2>

      {error && <div className="error">{error}</div>}

      {applications.length === 0 ? (
        <p className="muted">You have not applied to any slot yet.</p>
      ) : (
        <div className="slot-list">
          {applications.map((app) => (
            <div className="card slot-card" key={app._id}>
              <div className="slot-header">
                <div>
                  <h3>{app.slot?.title || "Slot"}</h3>
                  {app.slot && (
                    <p className="slot-dates">
                      {formatDate(app.slot.startDate)} to{" "}
                      {formatDate(app.slot.endDate)}
                    </p>
                  )}
                </div>
                <span className={`badge badge-${app.status}`}>{app.status}</span>
              </div>

              <p className="muted">Artworks submitted:</p>
              <div className="thumb-row">
                {app.artworks.map((artwork) => (
                  <div className="thumb" key={artwork._id}>
                    <img
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      onError={(e) => {
                        e.target.style.visibility = "hidden";
                      }}
                    />
                    <span className="small">{artwork.title}</span>
                  </div>
                ))}
              </div>

              {app.message && <p className="small">Your message: {app.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyApplications;