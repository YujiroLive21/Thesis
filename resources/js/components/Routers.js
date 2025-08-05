import ReactDOM from "react-dom";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Dashboard from "./Admin/Dashboard";
import ApplicantManagement from "./Admin/ApplicantManagement";
import QuestionManagement from "./Admin/QuestionManagement";
import ExamResults from "./Admin/ExamResults";
import ProctorAssignment from "./Admin/ProctorAssignment";
import ReportAnalytics from "./Admin/ReportAnalytics";
import SystemSettings from "./Admin/SystemSettings";
import ApplicationForm from "./ApplicationForm";
import LoginForm from "./LoginForm";
import LandingPage from "./Examinee/Landingpage";
import ExamPage from "./Examinee/ExamPage";

export default function Routers() {
  return (
    <Router>
      <Routes>
                <Route path="/Login" element={<LoginForm />} />
                <Route path="/Examinee/LandingPage" element={<LandingPage />} />
                <Route path="/Examinee/ExamPage" element={<ExamPage />} />

        <Route path="/apply" element={<ApplicationForm />} />
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/applicants" element={<ApplicantManagement />} />
        <Route path="/admin/questions" element={<QuestionManagement />} />
        <Route path="/admin/results" element={<ExamResults />} />
        <Route path="/admin/proctors" element={<ProctorAssignment />} />
        <Route path="/admin/reports" element={<ReportAnalytics />} />
        <Route path="/admin/settings" element={<SystemSettings />} />
      </Routes>
    </Router>
  );
}

if (document.getElementById("root")) {
  ReactDOM.render(<Routers />, document.getElementById("root"));
}