import { useState, useEffect } from "react";
import api, { getErrorMessage } from "../api";
import { formatDate } from "../utils";

function ApplicationReview() {
  const [slots, setSlots] = useState([]);
  const [slotId, setSlotId] = useState(""); // the slot being reviewed
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadingApps, setLoadingApps] = useState(false);
  const [busyId, setBusyId] = useState(null); // application being updated

  // Load this gallery's slots once, and select the first one
  useEffect(() => {
    const loadSlots = async () => {
      try {
        const { data } = await api.get("/slots/mine");
        setSlots(data);
        if (data.length > 0) setSlotId(data[0]._id);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoadingSlots(false);
      }
    };
    loadSlots();
  }, []);

  // Load the applications whenever a different slot is chosen
  useEffect(() => {
    if (!slotId) return;

    let ignore = false; // ignore an old answer if the slot changed meanwhile

    const loadApplications = async () => {
      setLoadingApps(true);
      setError("");
      try {
        const { data } = await api.get(`/applications/slot/${slotId}`);
        if (!ignore) setApplications(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoadingApps(false);
      }
    };
    loadApplications();

    return () => {
      ignore = true;
    };
  }, [slotId]);

  const handleDecision = async (application, status) => {
    setError("");
    setBusyId(application._id);

    try {
      const { data } = await api.patch(
        `/applications/${application._id}/status`,
        { status }
      );
      // Only update the status. The reply does not include the artist's
      // name or the artwork details, so we keep those from the list.
      setApplications((prev) =>
        prev.map((a) =>
          a._id === application._id ? { ...a, status: data.status } : a
        )
      );
    } catch (err) {
      // Shows messages like "Not enough space: 1 of 1 spots are already approved"
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const selectedSlot = slots.find((s) => s._id === slotId);

  // How many artworks are already approved for this slot
  const approvedCount = applications
    .filter((a) => a.status === "approved")
    .reduce((total, a) => total + a.artworks.length, 0);

  if (loadingSlots) return <p className="muted">Loading...</p>;

  if (slots.length === 0) {
    return (
      <p className="muted">
        You have no slots yet. Create one in the "My slots" tab first.
      </p>
    );
  }

  return (
    <div>
      <h2 className="section-title">Applications</h2>

      <label>Choose a slot</label>
      <select value={slotId} onChange={(e) => setSlotId(e.target.value)}>
        {slots.map((slot) => (
          <option key={slot._id} value={slot._id}>
            {slot.title} ({formatDate(slot.startDate)} to{" "}
            {formatDate(slot.endDate)})
          </option>
        ))}
      </select>

      {selectedSlot && (
        <p className="spots">
          Approved artworks: {approvedCount} of {selectedSlot.maxArtworks}
        </p>
      )}

      {error && <div className="error">{error}</div>}

      {loadingApps ? (
        <p className="muted">Loading applications...</p>
      ) : applications.length === 0 ? (
        <p className="muted">No one has applied to this slot yet.</p>
      ) : (
        <div className="slot-list">
          {applications.map((app) => (
            <div className="card slot-card" key={app._id}>
              <div className="slot-header">
                <div>
                  <h3>{app.artist?.name || "Unknown artist"}</h3>
                  <p className="muted">{app.artist?.email}</p>
                </div>
                <span className={`badge badge-${app.status}`}>{app.status}</span>
              </div>

              {app.message && <p className="small">"{app.message}"</p>}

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
                    <span className="small muted">
                      ₹{Number(artwork.price).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>

              {/* Buttons only appear while the decision is still open */}
              {app.status === "pending" && (
                <div className="row">
                  <button
                    className="btn btn-approve btn-small"
                    disabled={busyId === app._id}
                    onClick={() => handleDecision(app, "approved")}
                  >
                    Approve
                  </button>
                  <button
                    className="btn btn-danger btn-small"
                    disabled={busyId === app._id}
                    onClick={() => handleDecision(app, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ApplicationReview;