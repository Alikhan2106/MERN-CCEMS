import React from "react";
import { Link } from "react-router-dom";

const ClubDetailsModal = ({ club, onClose }) => {
  if (!club) return null;

  return (
    <div
      className="club-modal-overlay"
      onClick={onClose}
    >
      <div
        className="club-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="club-close"
          onClick={onClose}
          aria-label="Close club details"
        >
          ×
        </button>

        <span className="club-category">
          {club.category || "College Club"}
        </span>

        <h2>{club.title}</h2>

        <p>
          {club.description || "No club description available."}
        </p>

        <div className="club-fee">
          {club.Fees === 0
            ? "Free Membership"
            : club.Fees != null
              ? `Membership Fee: ₹${club.Fees}`
              : "Fee not specified"}
        </div>

        <Link
          className="club-join-btn"
          to={`/signup?club=${club._id}`}
        >
          Join This Club →
        </Link>
      </div>
    </div>
  );
};

export default ClubDetailsModal;