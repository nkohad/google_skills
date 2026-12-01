import { HashRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Shell from './components/Shell.jsx';
import Home from './screens/journey/Home.jsx';
import Goals from './screens/journey/Goals.jsx';
import Documents from './screens/journey/Documents.jsx';
import Strengths from './screens/journey/Strengths.jsx';
import Roadmap from './screens/journey/Roadmap.jsx';
import Lab from './screens/lab/Lab.jsx';
import Soon from './screens/Soon.jsx';
import LaunchpadHome from './screens/LaunchpadHome.jsx';
import MentorDirectory from './screens/MentorDirectory.jsx';
import MentorProfile from './screens/MentorProfile.jsx';
import BookingConfirmed from './screens/BookingConfirmed.jsx';
import Course from './screens/Course.jsx';
import Pods from './screens/Pods.jsx';
import PodSpace from './screens/PodSpace.jsx';
import MentorDashboard from './screens/MentorDashboard.jsx';
import MentorSession from './screens/MentorSession.jsx';
import { setRole, useStore } from './state/store.js';

function ScrollToTop() {
  const { pathname } = useLocation();
  // Block body on purpose: a concise arrow would make scrollTo's return value
  // the effect's cleanup function, which React then tries to call.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

// The role follows the route rather than overriding it, so a mentor screen can
// be deep-linked or shared. The top-bar switcher navigates; this keeps the
// switcher's own state honest about which side you are actually looking at.
function SyncRoleWithRoute() {
  const { role } = useStore();
  const { pathname } = useLocation();
  const onMentorSide = pathname === '/mentor' || pathname.startsWith('/mentor/');
  const shouldBe = onMentorSide ? 'mentor' : 'learner';

  useEffect(() => {
    if (role !== shouldBe) setRole(shouldBe);
  }, [role, shouldBe]);

  return null;
}

// Hash routing everywhere by default, so the build works from file:// and from
// any static host with no rewrite rules. Some embedded hosts reject a "#/path"
// hash, so a build made with VITE_ROUTER=memory keeps routing in memory instead.
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : HashRouter;

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <SyncRoleWithRoute />
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/strengths" element={<Strengths />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/lab/:id" element={<Lab />} />
          <Route path="/soon/:page" element={<Soon />} />
          <Route path="/launchpad" element={<LaunchpadHome />} />
          <Route path="/mentors" element={<MentorDirectory />} />
          <Route path="/mentors/:id" element={<MentorProfile />} />
          <Route path="/booked/:id" element={<BookingConfirmed />} />
          <Route path="/course/:slug?" element={<Course />} />
          <Route path="/pods" element={<Pods />} />
          <Route path="/pods/:podId" element={<PodSpace />} />
          <Route path="/pod" element={<Navigate to="/pods" replace />} />
          <Route path="/mentor" element={<MentorDashboard />} />
          <Route path="/mentor/session/:menteeId" element={<MentorSession />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </Router>
  );
}
