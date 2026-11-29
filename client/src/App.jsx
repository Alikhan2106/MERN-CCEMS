
import React from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";

import Home from "./pages/Home";
import EventDetails from "./pages/EventDetail";

import AddEvent from "./admin/AddEvent";
import CreateClub from "./admin/AddClub";
import { EditEvent } from "./admin/EditEvent";
import { UpdateClub } from "./admin/EditClub";
import { EventList } from "./admin/EventList";
import { ClubList } from "./admin/ClubList";
import AdminLayout from "./admin/AdminLayout";

import Login from "./auth/Login";
import Signup from "./auth/Signup";
import ProtectedRoute from "./auth/ProtectedRoute";

import AdminDashboard from "./admin/AdminDashboard";
import StudentDashboard from "./student/StudentDashboard";
import MembershipManagement from "./admin/MembershipManagement";

import CoordinatorDashboard from "./coordinator/CoordinatorDashboard";
import CoordinatorLayout from "./coordinator/CoordinatorLayout";

import { AuthProvider } from "./context/AuthContext";
import CoordinatorEventList from "./coordinator/CoordinatorEventList";
import CoordinatorAddEvent from "./coordinator/CoordinatorAddEvent";
import CoordinatorEditEvent from "./coordinator/CoordinatorEditEvent";
import CoordinatorMemberships from "./coordinator/CoordinatorMemberships";

const router = createBrowserRouter([
  // Public routes
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/Event/:id",
    element: <EventDetails />,
  },
  {
    path: "/events/:id",
    element: <EventDetails />,
  },

  // Admin-only routes
  {
    element: <ProtectedRoute allowedRoles={["admin"]} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            path: "/admin/dashboard",
            element: <AdminDashboard />,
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
          {
            path: "/admin/Clubs",
            element: <ClubList />,
          },
          {
            path: "/admin/Clubs/add",
            element: <CreateClub />,
          },
          {
            path: "/admin/Clubs/edit/:id",
            element: <UpdateClub />,
          },
          {
            path: "/admin/Memberships",
            element: <MembershipManagement />,
          },
        ],
      },
    ],
  },

  // Student-only routes
  {
    element: <ProtectedRoute allowedRoles={["student"]} />,
    children: [
      {
        path: "/student/dashboard",
        element: <StudentDashboard />,
      },
    ],
  },

  // Coordinator-only routes
  {
    element: <ProtectedRoute allowedRoles={["clubCoordinator"]} />,
    children: [
      {
        element: <CoordinatorLayout />,
        children: [
          {
            path: "/coordinator/dashboard",
            element: <CoordinatorDashboard />,
          },
          {
            path: "/coordinator/events",
            element: <CoordinatorEventList />,
          },
          {
            path: "/coordinator/events/add",
            element: <CoordinatorAddEvent />,
          },
          {
            path: "/coordinator/events/edit/:id",
            element: <CoordinatorEditEvent />,
          },
          {
            path: "/coordinator/memberships",
            element: <CoordinatorMemberships />,
          },
        ],
      },
    ],
  },

  // Fallback
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
