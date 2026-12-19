import React, { useEffect, useRef } from "react";
import "./Header.css";

const Header = () => {
  const imgRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const handleScroll = () => {
      if (!imgRef.current) return;
      const offset = Math.min(window.scrollY * 0.25, 140);
      imgRef.current.style.transform = `scale(1.06) translateY(${offset}px)`;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="hero-section" aria-label="Featured showcase">
      <img
        ref={imgRef}
        src="/header_img.png"
        alt="Signature freshly prepared food"
        className="hero-bg-img"
      />
      <div className="hero-scrim" />
      <div className="hero-radial-glow" />

      <div className="hero-content">
        <span className="hero-eyebrow">25–30 MIN HOT DELIVERY • CHEF&apos;S PICK</span>
        <h1>Crafted dishes, delivered while still sizzling.</h1>
        <p>
          Explore a curated menu of chef-crafted plates made with fresh local ingredients—ordered in seconds and tracked straight to your door.
        </p>
        <div className="hero-actions">
          <a href="#explore-menu" className="hero-primary-cta">
            Explore Menu
          </a>
          <a href="#food-display" className="hero-secondary-cta">
            Free delivery over $35
          </a>
        </div>
      </div>

      <a href="#explore-menu" className="hero-scroll-cue" aria-label="Scroll to menu">
        <span>Scroll to explore</span>
        <span className="scroll-arrow" aria-hidden="true">↓</span>
      </a>
    </section>
  );
};

export default Header;
