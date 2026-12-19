import { useState, useEffect } from "react";
import api, { getErrorMessage } from "../api";

const emptyForm = {
  title: "",
  description: "",
  startDate: "",
  endDate: "",
  maxArtworks: "",
};

// Turns a stored date into readable text, e.g. "10 Mar 2027"
const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // dates are saved at midnight UTC, so show them as UTC
  });

function SlotManager() {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load this gallery's slots once, when the page opens
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/slots/mine");
        setSlots(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    // The form holds text, but the backend expects a number here
    const payload = { ...form, maxArtworks: Number(form.maxArtworks) };

    try {
      const { data } = await api.post("/slots", payload);

      // Add the new slot and keep the list sorted by start date
      const updated = [...slots, data].sort(
        (a, b) => new Date(a.startDate) - new Date(b.startDate)
      );
      setSlots(updated);
      setForm(emptyForm);
      setSuccess("Exhibition slot created");
    } catch (err) {
      // This also shows the overlap, past-date and end-before-start messages
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Create an exhibition slot</h2>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <div className="form-grid">
          <div>
            <label>Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Spring Colors"
              required
            />
          </div>

          <div>
            <label>Maximum artworks</label>
            <input
              type="number"
              name="maxArtworks"
              value={form.maxArtworks}
              onChange={handleChange}
              placeholder="e.g. 8"
              min="1"
              required
            />
          </div>

          <div>
            <label>Start date</label>
            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>End date</label>
            <input
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <label>Description (optional)</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          placeholder="What is this exhibition about?"
        />

        <div className="row">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create slot"}
          </button>
        </div>
      </form>

      <h2 className="section-title">My exhibition slots</h2>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : slots.length === 0 ? (
        <p className="muted">You have not created any slots yet.</p>
      ) : (
        <div className="slot-list">
          {slots.map((slot) => (
            <div className="card slot-card" key={slot._id}>
              <h3>{slot.title}</h3>
              <p className="slot-dates">
                {formatDate(slot.startDate)} to {formatDate(slot.endDate)}
              </p>
              <p className="muted">Space for {slot.maxArtworks} artworks</p>
              {slot.description && <p className="small">{slot.description}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SlotManager;