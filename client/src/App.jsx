import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Home from "./pages/Home";
import { EventDetails } from "./pages/EventDetail";
import AddEvent from "./admin/AddEvent";
import { EditEvent } from "./admin/EditEvent";
import { EventList } from "./admin/EventList";


const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/Event/:id",
    element: <EventDetails />,
  },
  {
    path: "/admin/Events",
    element: <EventList />,
  },
  {
    path: "/admin/Events/add",
    element: <AddEvent />,
  },
  {
    path: "/admin/Events/edit/:id",
    element: <EditEvent />,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}