import React from "react";
import "./AppDownload.css";
import { assets } from "../../assets/assets";

const AppDownload = () => {
  return (
    <section className="app-download" id="app-download">
      <div className="app-download-copy">
        <span className="app-download-kicker">Mobile Experience</span>
        <h2>Order faster on the Tomato App</h2>
        <p>Get live courier tracking, saved favorites, and instant checkout on iOS &amp; Android.</p>
      </div>
      <div className="app-download-plateforms">
        <img src={assets.play_store} alt="Get it on Google Play" />
        <img src={assets.app_store} alt="Download on the App Store" />
      </div>
    </section>
  );
};

export default AppDownload;
