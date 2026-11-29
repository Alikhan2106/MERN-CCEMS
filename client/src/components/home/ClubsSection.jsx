import React from "react";
import ClubCard from "./ClubCard";
import ClubDetailsModal from "./ClubDetailsModal";

const ClubsSection = ({
  clubs,
  clubsLoading,
  clubsError,
  fetchClubs,
  selectedClub,
  setSelectedClub,
}) => {
  return (
    <section className="section container" id="clubs">
      <div className="section-header">
        <div>
          <div className="section-label">
            FIND YOUR COMMUNITY
          </div>

          <h2>Explore College Clubs</h2>

          <p>
            Discover your interests, connect with students
            and become part of a campus community.
          </p>
        </div>
      </div>

      {clubsLoading ? (
        <div className="empty-state">
          <h3>Loading Clubs...</h3>
          <p>Please wait while we fetch college clubs.</p>
        </div>
      ) : clubsError ? (
        <div className="empty-state">
          <h3>Unable to Load Clubs</h3>
          <p>{clubsError}</p>

          <button
            className="primary-btn"
            onClick={fetchClubs}
          >
            Try Again
          </button>
        </div>
      ) : clubs.length === 0 ? (
        <div className="empty-state">
          <h3>No Clubs Available</h3>
          <p>
            New clubs will appear here when added by the admin.
          </p>
        </div>
      ) : (
        <div className="club-grid">
          {clubs.map((club) => (
            <ClubCard
              key={club._id}
              club={club}
              onViewDetails={setSelectedClub}
            />
          ))}
        </div>
      )}

      <ClubDetailsModal
        club={selectedClub}
        onClose={() => setSelectedClub(null)}
      />
    </section>
  );
};

export default ClubsSection;