import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Shell from './components/Shell.jsx';
import BookSession from './screens/BookSession.jsx';
import Cards from './screens/Cards.jsx';
import Course from './screens/Course.jsx';
import Evaluation from './screens/Evaluation.jsx';
import Home from './screens/Home.jsx';
import Lab from './screens/Lab.jsx';
import Launchpad from './screens/Launchpad.jsx';
import Mentor from './screens/Mentor.jsx';
import Mentors from './screens/Mentors.jsx';
import PodRoom from './screens/PodRoom.jsx';
import Pods from './screens/Pods.jsx';
import Session from './screens/Session.jsx';
import Roadmap from './screens/Roadmap.jsx';
import RoadmapBuilder from './screens/RoadmapBuilder.jsx';

export default function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/roadmaps/new" element={<RoadmapBuilder />} />
          <Route path="/roadmaps/:id/evaluation" element={<Evaluation />} />
          <Route path="/roadmaps/:id" element={<Roadmap />} />
          <Route path="/launchpad" element={<Launchpad />} />
          <Route path="/launchpad/mentors" element={<Mentors />} />
          <Route path="/launchpad/mentors/:id" element={<Mentor />} />
          <Route path="/launchpad/mentors/:id/book" element={<BookSession />} />
          <Route path="/launchpad/mentors/sessions/:id" element={<Session />} />
          <Route path="/launchpad/pods" element={<Pods />} />
          <Route path="/launchpad/pods/:id" element={<PodRoom />} />
          <Route path="/courses/:id" element={<Course />} />
          <Route path="/courses/:id/labs/:n" element={<Lab />} />
          <Route path="/labs/:id" element={<Lab />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
