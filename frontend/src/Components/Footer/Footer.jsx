import React from "react";
import "./Footer.css";
import { assets } from "../../assets/assets";

const Footer = () => {
  return (
    <footer className="footer" id="footer">
      <div className="footer-inner">
        <div className="footer-content">
          <div className="footer-content-left">
            <img src={assets.logo} alt="Tomato" className="footer-logo" />
            <p>
              Freshly prepared dishes crafted with local ingredients and delivered hot to your doorstep.
            </p>
            <div className="footer-social-icons">
              <img src={assets.facebook_icon} alt="Facebook" />
              <img src={assets.twitter_icon} alt="Twitter" />
              <img src={assets.linkedin_icon} alt="LinkedIn" />
            </div>
          </div>

          <div className="footer-content-center">
            <h2>Company</h2>
            <ul>
              <li>Home</li>
              <li>About us</li>
              <li>Delivery</li>
              <li>Privacy Policy</li>
            </ul>
          </div>

          <div className="footer-content-right">
            <h2>Get in Touch</h2>
            <ul>
              <li>+1-212-456-7890</li>
              <li>contact@Tomato.com</li>
            </ul>
          </div>
        </div>
        <hr />
        <p className="footer-copyright">
          Copyright {new Date().getFullYear()} &copy; Tomato.com - All Rights Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
