import { useState, useEffect } from "react";
import api, { getErrorMessage } from "../api";
import { formatDate } from "../utils";

function SlotBrowser() {
  const [slots, setSlots] = useState([]);
  const [artworks, setArtworks] = useState([]);
  const [appliedSlotIds, setAppliedSlotIds] = useState([]);
  const [openSlotId, setOpenSlotId] = useState(null); // which slot's form is open
  const [selected, setSelected] = useState([]); // chosen artwork ids
  const [message, setMessage] = useState("");
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load slots, my artworks and my applications together, once
  useEffect(() => {
    const load = async () => {
      try {
        const [slotsRes, artworksRes, appsRes] = await Promise.all([
          api.get("/slots"),
          api.get("/artworks"),
          api.get("/applications/mine"),
        ]);
        setSlots(slotsRes.data);
        setArtworks(artworksRes.data);
        // Remember which slots I have already applied to
        setAppliedSlotIds(appsRes.data.map((app) => app.slot?._id));
      } catch (err) {
        setPageError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openForm = (slotId) => {
    setOpenSlotId(slotId);
    setSelected([]);
    setMessage("");
    setFormError("");
    setSuccess("");
  };

  const closeForm = () => {
    setOpenSlotId(null);
    setFormError("");
  };

  // Add the artwork to the chosen list, or remove it if already chosen
  const toggleArtwork = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleApply = async (slot) => {
    setFormError("");

    if (selected.length === 0) {
      setFormError("Select at least one artwork");
      return;
    }

    setSaving(true);
    try {
      await api.post("/applications", {
        slotId: slot._id,
        artworkIds: selected,
        message,
      });
      setAppliedSlotIds([...appliedSlotIds, slot._id]);
      setOpenSlotId(null);
      setSuccess(`Application sent to "${slot.title}"`);
    } catch (err) {
      // Shows messages like "You can only submit your own artworks"
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div>
      <h2 className="section-title">Open exhibition slots</h2>

      {pageError && <div className="error">{pageError}</div>}
      {success && <div className="success">{success}</div>}

      {slots.length === 0 ? (
        <p className="muted">No exhibition slots are open right now.</p>
      ) : (
        <div className="slot-list">
          {slots.map((slot) => {
            const applied = appliedSlotIds.includes(slot._id);
            const isOpen = openSlotId === slot._id;

            return (
              <div className="card slot-card" key={slot._id}>
                <div className="slot-header">
                  <div>
                    <h3>{slot.title}</h3>
                    <p className="muted">
                      Hosted by {slot.gallery?.name || "a gallery"}
                    </p>
                  </div>
                  {applied && <span className="badge badge-applied">Applied</span>}
                </div>

                <p className="slot-dates">
                  {formatDate(slot.startDate)} to {formatDate(slot.endDate)}
                </p>
                <p className="muted">Space for {slot.maxArtworks} artworks</p>
                {slot.description && <p className="small">{slot.description}</p>}

                {!applied && !isOpen && (
                  <button
                    className="btn btn-small"
                    onClick={() => openForm(slot._id)}
                  >
                    Apply
                  </button>
                )}

                {isOpen && (
                  <div className="apply-panel">
                    <h4>Choose the artworks you want to show</h4>

                    {formError && <div className="error">{formError}</div>}

                    {artworks.length === 0 ? (
                      <p className="muted">
                        You have no artworks yet. Add one in the "My artworks"
                        tab first.
                      </p>
                    ) : (
                      <div className="check-list">
                        {artworks.map((artwork) => (
                          <label className="check-item" key={artwork._id}>
                            <input
                              type="checkbox"
                              checked={selected.includes(artwork._id)}
                              onChange={() => toggleArtwork(artwork._id)}
                            />
                            <span>
                              {artwork.title}{" "}
                              <span className="muted">({artwork.medium})</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    )}

                    <label>Message to the gallery (optional)</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={2}
                      placeholder="Why would your work fit this exhibition?"
                    />

                    <div className="row">
                      <button
                        className="btn btn-small"
                        onClick={() => handleApply(slot)}
                        disabled={saving || artworks.length === 0}
                      >
                        {saving ? "Sending..." : "Send application"}
                      </button>
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={closeForm}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SlotBrowser;