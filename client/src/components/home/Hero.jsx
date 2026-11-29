import React from "react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="hero" id="home">
      <div className="container">
        <div className="hero-content">
          <div className="hero-tag">
            <span></span>
            CAMPUS EVENTS • ONE PLATFORM
          </div>

          <h1>
            Your Campus.
            <br />
            Your Events.
            <br />
            <span>Your Experience.</span>
          </h1>

          <p>
            Discover exciting college events, explore new opportunities,
            connect with your campus community and never miss a moment
            worth remembering.
          </p>

          <div className="hero-actions">
            <a href="#events">
              <button className="primary-btn">
                Explore Events →
              </button>
            </a>

            <Link to="/signup">
              <button className="secondary-btn">
                Get Started
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;