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
import LandingPage from "./Examinee/LandingPage";
import ExamPage from "./Examinee/ExamPage";
import ResultPage from "./Examinee/ResultPage";
import ProtectedRoute from "./ProtectedRoute";

export default function Routers() {
    return (
        <Router>
            <Routes>
                <Route path="/apply" element={<ApplicationForm />} />
                <Route path="/admin/login" element={<Login />} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/admin/dashboard" element={<Dashboard />} />
                    <Route
                        path="/admin/applicants"
                        element={<ApplicantManagement />}
                    />
                    <Route
                        path="/admin/questions"
                        element={<QuestionManagement />}
                    />
                    <Route path="/admin/results" element={<ExamResults />} />
                    <Route
                        path="/admin/proctors"
                        element={<ProctorAssignment />}
                    />
                    <Route
                        path="/admin/reports"
                        element={<ReportAnalytics />}
                    />
                    <Route
                        path="/admin/settings"
                        element={<SystemSettings />}
                    />
                </Route>
                <Route path="/examinee/landing" element={<LandingPage />} />
                <Route path="/examinee/exam" element={<ExamPage />} />
                <Route path="/examinee/ResultPage" element={<ResultPage />} />
            </Routes>
        </Router>
    );
}

if (document.getElementById("root")) {
    ReactDOM.render(<Routers />, document.getElementById("root"));
}
