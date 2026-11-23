import { Route, Routes } from "react-router-dom";
import RequireAuth from "./components/auth/RequireAuth";
import AppLayout from "./components/layout/AppLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Placeholder from "./pages/Placeholder";
import Styleguide from "./pages/Styleguide";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/styleguide" element={<Styleguide />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/inbox" element={<Placeholder title="Inbox" note="Ticket list arrives in step 6.5." />} />
          <Route path="/inbox/:id" element={<Placeholder title="Ticket" note="Ticket detail arrives in step 6.6." />} />
          <Route path="/policies" element={<Placeholder title="Policies" note="Policy editor arrives in step 6.8." />} />
          <Route path="/settings" element={<Placeholder title="Settings" note="Settings arrive in step 6.9." />} />
          <Route path="*" element={<Placeholder title="Page not found" note="This page does not exist." />} />
        </Route>
      </Route>
    </Routes>
  );
}
