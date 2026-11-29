
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../admin/adminApi";
import CoordinatorEventForm from "./CoordinatorEventForm";

const CoordinatorAddEvent = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (eventData) => {
    setSubmitting(true);

    try {
      await API.post("/events/coordinator/add", eventData);
      alert("Event created successfully!");
      navigate("/coordinator/events");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CoordinatorEventForm
      heading="Create New Event"
      buttonText="Create Event"
      onSubmit={handleCreate}
      submitting={submitting}
    />
  );
};

export default CoordinatorAddEvent;
