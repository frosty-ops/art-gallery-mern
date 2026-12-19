import { useState } from "react";
import Navbar from "../components/Navbar";
import ArtworkManager from "../components/ArtworkManager";
import SlotBrowser from "../components/SlotBrowser";
import MyApplications from "../components/MyApplications";

function ArtistDashboard() {
  const [tab, setTab] = useState("artworks");

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="tabs">
          <button
            className={`tab ${tab === "artworks" ? "tab-active" : ""}`}
            onClick={() => setTab("artworks")}
          >
            My artworks
          </button>
          <button
            className={`tab ${tab === "slots" ? "tab-active" : ""}`}
            onClick={() => setTab("slots")}
          >
            Browse slots
          </button>
          <button
            className={`tab ${tab === "applications" ? "tab-active" : ""}`}
            onClick={() => setTab("applications")}
          >
            My applications
          </button>
        </div>

        {tab === "artworks" && <ArtworkManager />}
        {tab === "slots" && <SlotBrowser />}
        {tab === "applications" && <MyApplications />}
      </div>
    </>
  );
}

export default ArtistDashboard;