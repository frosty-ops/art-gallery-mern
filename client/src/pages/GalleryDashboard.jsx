import { useState } from "react";
import Navbar from "../components/Navbar";
import SlotManager from "../components/SlotManager";
import ApplicationReview from "../components/ApplicationReview";

function GalleryDashboard() {
  const [tab, setTab] = useState("slots");

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="tabs">
          <button
            className={`tab ${tab === "slots" ? "tab-active" : ""}`}
            onClick={() => setTab("slots")}
          >
            My slots
          </button>
          <button
            className={`tab ${tab === "applications" ? "tab-active" : ""}`}
            onClick={() => setTab("applications")}
          >
            Applications
          </button>
        </div>

        {tab === "slots" && <SlotManager />}
        {tab === "applications" && <ApplicationReview />}
      </div>
    </>
  );
}

export default GalleryDashboard;