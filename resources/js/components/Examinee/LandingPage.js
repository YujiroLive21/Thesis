import React, { useState, useEffect } from "react";
import { Card, Button, Space, Typography, Modal, message } from "antd";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "../../../sass/Examinee/LandingPage.scss";
import "../../../sass/Examinee/ExamSelectionModal.scss";

const { Title, Text } = Typography;

const LandingPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [completedSubjects, setCompletedSubjects] = useState([]);
    const navigate = useNavigate(); // Hook for navigation

    const subjects = ["English", "Math", "Science"]; // Match case with ExamPage

    useEffect(() => {
        console.log("LandingPage component mounted");
        console.log("Completed subjects:", completedSubjects);
        if (!document.getElementById("landing-page-root")) {
            console.error(
                "Root element not found. Check your HTML index file."
            );
        }
    }, [completedSubjects]);

    const handleStartExam = () => {
        if (completedSubjects.length === subjects.length) {
            message.error("All subjects have been completed");
            return;
        }
        setIsModalOpen(true);
    };

    const handleSubjectSelect = (subject) => {
        setSelectedSubject(subject);
    };

    const handleConfirm = () => {
        if (!selectedSubject) {
            message.error("Please select a subject");
            return;
        }
        console.log("Starting exam for:", selectedSubject);
        setCompletedSubjects([...completedSubjects, selectedSubject]);
        // Navigate to ExamPage with selected subject and completed subjects
        navigate("/examinee/exam", {
            state: { currentSubject: selectedSubject, completedSubjects },
        });
        message.success(`Exam started for ${selectedSubject}`);
        setIsModalOpen(false);
        setSelectedSubject(null);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setSelectedSubject(null);
    };

    return (
        <div className="landing-page-container" id="landing-page-root">
            <div className="university-header">
                <img
                    src="/logo.svg"
                    alt="FSUU Logo"
                    className="university-logo"
                />
                <Title level={1} className="centered-title">
                    FATHER SATURNINO URIOS UNIVERSITY
                </Title>
            </div>

            <Card title="Entrance Examination" className="exam-card">
                <Space
                    direction="vertical"
                    size="large"
                    style={{ width: "100%" }}
                >
                    <Text className="welcome-text">
                        Welcome to Father Saturnino Urios University's Entrance
                        Examination.
                    </Text>
                    <Text className="instructions-header">
                        Exam Instructions
                    </Text>
                    <ul className="instructions-list">
                        <li>
                            The exam contains 3 sections: English, Math,
                            Science.
                        </li>
                        <li>
                            You have 40 minutes per subject to complete the
                            test.
                        </li>
                        <li>
                            Please remain seated and focused throughout the
                            exam.
                        </li>
                        <li>
                            Do not attempt to open other tabs, programs, or
                            browsers.
                        </li>
                        <li>
                            All actions are monitored by the proctor and system.
                        </li>
                    </ul>
                    <Button
                        onClick={handleStartExam}
                        className="start-exam-button"
                        style={{ margin: "0 auto", display: "block" }}
                    >
                        Start Exam
                    </Button>
                </Space>
            </Card>

            <Modal
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                className="exam-selection-modal"
            >
                <Card className="subject-card" bordered={false}>
                    <Title level={3} className="modal-title">
                        Select Your Subject
                    </Title>
                    <Text className="modal-instruction-text">
                        Select a subject to begin. Each subject is limited to 40
                        minutes, with one subject at a time.
                    </Text>
                    <div className="subject-selection">
                        {subjects.map((subject) => (
                            <Button
                                key={subject}
                                className={`subject-option ${
                                    selectedSubject === subject
                                        ? "selected"
                                        : ""
                                }`}
                                onClick={() => handleSubjectSelect(subject)}
                                disabled={completedSubjects.includes(subject)}
                            >
                                <span className="option-text">{subject}</span>
                            </Button>
                        ))}
                    </div>
                    <div className="modal-footer-buttons">
                        <Button
                            onClick={handleCancel}
                            className="modal-cancel-button"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirm}
                            className="modal-confirm-button"
                        >
                            Confirm
                        </Button>
                    </div>
                </Card>
            </Modal>
        </div>
    );
};

export default LandingPage;
