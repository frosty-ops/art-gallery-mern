import { useState, useEffect } from "react";
import api, { getErrorMessage } from "../api";

// Shown when an image link is broken
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
      <rect width="100%" height="100%" fill="#efe7de"/>
      <text x="50%" y="50%" fill="#7a6f66" font-family="sans-serif"
        font-size="18" text-anchor="middle">Image not available</text>
    </svg>`
  );

const emptyForm = {
  title: "",
  medium: "",
  price: "",
  imageUrl: "",
  description: "",
};

function ArtworkManager() {
  const [artworks, setArtworks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null = adding a new one
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load the artist's artworks once, when the page opens
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/artworks");
        setArtworks(data);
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

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    // The form holds text, but the backend expects price as a number
    const payload = { ...form, price: Number(form.price) };

    try {
      if (editingId) {
        const { data } = await api.put(`/artworks/${editingId}`, payload);
        setArtworks(artworks.map((a) => (a._id === editingId ? data : a)));
        setSuccess("Artwork updated");
      } else {
        const { data } = await api.post("/artworks", payload);
        setArtworks([data, ...artworks]); // newest first
        setSuccess("Artwork added");
      }
      resetForm();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (artwork) => {
    setEditingId(artwork._id);
    setForm({
      title: artwork.title,
      medium: artwork.medium,
      price: artwork.price,
      imageUrl: artwork.imageUrl,
      description: artwork.description || "",
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (artwork) => {
    if (!window.confirm(`Delete "${artwork.title}"?`)) return;

    setError("");
    setSuccess("");
    try {
      await api.delete(`/artworks/${artwork._id}`);
      setArtworks(artworks.filter((a) => a._id !== artwork._id));
      if (editingId === artwork._id) resetForm();
      setSuccess("Artwork deleted");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit artwork" : "Add a new artwork"}</h2>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <div className="form-grid">
          <div>
            <label>Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Sunset Over Hills"
              required
            />
          </div>

          <div>
            <label>Medium</label>
            <input
              name="medium"
              value={form.medium}
              onChange={handleChange}
              placeholder="e.g. Oil on canvas"
              required
            />
          </div>

          <div>
            <label>Price (₹)</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="e.g. 4500"
              required
            />
          </div>

          <div>
            <label>Image link</label>
            <input
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://..."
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
          placeholder="A few words about this artwork"
        />

        <div className="row">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save changes" : "Add artwork"}
          </button>
          {editingId && (
            <button
              className="btn btn-secondary"
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 className="section-title">My artworks</h2>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : artworks.length === 0 ? (
        <p className="muted">You have not added any artworks yet.</p>
      ) : (
        <div className="grid">
          {artworks.map((artwork) => (
            <div className="card artwork-card" key={artwork._id}>
              <img
                src={artwork.imageUrl}
                alt={artwork.title}
                onError={(e) => {
                  e.target.onerror = null; // avoid an endless loop
                  e.target.src = PLACEHOLDER;
                }}
              />
              <div className="artwork-body">
                <h3>{artwork.title}</h3>
                <p className="muted">{artwork.medium}</p>
                <p className="price">
                  ₹{Number(artwork.price).toLocaleString("en-IN")}
                </p>
                {artwork.description && (
                  <p className="small">{artwork.description}</p>
                )}
                <div className="row">
                  <button
                    className="btn btn-secondary btn-small"
                    onClick={() => startEdit(artwork)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-small"
                    onClick={() => handleDelete(artwork)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ArtworkManager;