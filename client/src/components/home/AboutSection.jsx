import React from "react";
import { Link } from "react-router-dom";

const AboutSection = () => {
  return (
    <section className="container" id="about">
      <div className="cta">
        <h2>Make Your College Life Count.</h2>

        <p>
          Discover opportunities, participate in events and create
          unforgettable campus memories with CCEMS.
        </p>

        <Link to="/signup">
          Join the Community →
        </Link>
      </div>
    </section>
  );
};

export default AboutSection;