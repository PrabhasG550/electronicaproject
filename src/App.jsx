import { Navigate, Route, Routes } from "react-router-dom";
import {
  CheckoutScreen,
  CommCenterScreen,
  CommLoginScreen,
  EventScreen,
  HomeScreen,
} from "./screens/AttendeeScreens";
import {
  CommThreadScreen,
  DashboardScreen,
  EventsScreen,
  FinanceScreen,
  HostLoginScreen,
  HostSignupScreen,
  InvitesScreen,
  NewCommScreen,
  SendCommsScreen,
} from "./screens/HostScreens";
import { useApp } from "./state";

function RequireHost({ children }) {
  const { hostAuthenticated } = useApp();
  if (!hostAuthenticated) {
    return <Navigate to="/host-login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="stage">
      <div className="phone-slot">
      <div className="phone">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/event" element={<EventScreen />} />
          <Route path="/checkout" element={<CheckoutScreen />} />
          <Route path="/comm-login" element={<CommLoginScreen />} />
          <Route path="/comm" element={<CommCenterScreen />} />
          <Route path="/host-login" element={<HostLoginScreen />} />
          <Route path="/host-signup" element={<HostSignupScreen />} />
          <Route
            path="/host"
            element={
              <RequireHost>
                <DashboardScreen />
              </RequireHost>
            }
          />
          <Route
            path="/events"
            element={
              <RequireHost>
                <EventsScreen />
              </RequireHost>
            }
          />
          <Route
            path="/finance"
            element={
              <RequireHost>
                <FinanceScreen />
              </RequireHost>
            }
          />
          <Route
            path="/invites"
            element={
              <RequireHost>
                <InvitesScreen />
              </RequireHost>
            }
          />
          <Route
            path="/comms"
            element={
              <RequireHost>
                <SendCommsScreen />
              </RequireHost>
            }
          />
          <Route
            path="/comms/:eventId"
            element={
              <RequireHost>
                <CommThreadScreen />
              </RequireHost>
            }
          />
          <Route
            path="/comms/:eventId/new"
            element={
              <RequireHost>
                <NewCommScreen />
              </RequireHost>
            }
          />
        </Routes>
      </div>
      </div>
    </div>
  );
}
