
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API } from "../admin/adminApi";
import CoordinatorEventForm from "./CoordinatorEventForm";

const CoordinatorEditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await API.get("/events/coordinator/my-events");
        const events = response.data.events || [];

        const selectedEvent = events.find(
          (item) => item._id === id
        );

        if (!selectedEvent) {
          setError("Event not found or you do not have permission to edit it.");
          return;
        }

        setEvent(selectedEvent);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load event details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleUpdate = async (eventData) => {
    setSubmitting(true);

    try {
      await API.put(
        `/events/coordinator/update/${id}`,
        eventData
      );

      alert("Event updated successfully!");
      navigate("/coordinator/events");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p>Loading event details...</p>;
  }

  if (error) {
    return (
      <div style={{ padding: 25 }}>
        <h2>Unable to Edit Event</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/coordinator/events")}>
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <CoordinatorEventForm
      initialValues={event}
      heading="Edit Event"
      buttonText="Save Changes"
      onSubmit={handleUpdate}
      submitting={submitting}
    />
  );
};

export default CoordinatorEditEvent;
