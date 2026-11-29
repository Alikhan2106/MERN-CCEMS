import React, { useState } from "react";
import { Link } from "react-router-dom";

const ClubCard = ({ club, onViewDetails }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="club-card">
      <div className="club-image">
        {club.image && !imageError ? (
          <img
            src={club.image}
            alt={club.title}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="image-placeholder">✦</div>
        )}
      </div>

      <div className="club-content">
        <span className="club-category">
          {club.category || "College Club"}
        </span>

        <h3>{club.title || "Untitled Club"}</h3>

        <p>
          {club.description ||
            "Discover this club and its activities."}
        </p>

        <div className="club-fee">
          {club.Fees === 0
            ? "Free Membership"
            : club.Fees != null
              ? `Membership Fee: ₹${club.Fees}`
              : "Fee not specified"}
        </div>

        <div className="club-actions">
          <button
            className="club-view-btn"
            onClick={() => onViewDetails(club)}
          >
            View Details
          </button>

          <Link
            className="club-join-btn"
            to={`/signup?club=${club._id}`}
          >
            Join Club →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ClubCard;