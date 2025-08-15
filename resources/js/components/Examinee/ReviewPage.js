import React, { useState, useEffect } from "react";
import { Button, Typography, Modal, message, Select } from "antd";
import { useNavigate } from "react-router-dom";
import "../../../sass/Examinee/ReviewPage.scss";
import "../../../sass/Examinee/ExamSelectionModal.scss";

const { Title, Text } = Typography;
const { Option } = Select;

const ReviewPage = ({
    subject,
    questions,
    answers,
    onEdit,
    onProceed,
    timeLeft,
    formatTime,
    completedSubjects,
    setCompletedSubjects,
    allSubjects,
    allAnswers,
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isFinalReviewModalOpen, setIsFinalReviewModalOpen] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [finalReview, setFinalReview] = useState(false);
    const [displaySubject, setDisplaySubject] = useState(subject);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState("Please Wait...");
    const navigate = useNavigate();

    const availableSubjects = ["English", "Math", "Science"].filter(
        (s) => !completedSubjects.includes(s) && s !== subject
    );

    const unansweredCount = answers.filter((answer) => answer === null).length;

    const handleProceed = () => {
        const potentialCompletedSubjects = [...completedSubjects, subject];
        if (potentialCompletedSubjects.length >= 3) {
            setCompletedSubjects(potentialCompletedSubjects);
            setIsFinalReviewModalOpen(true);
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
        setCompletedSubjects([...completedSubjects, subject]);
        onProceed(selectedSubject);
        setIsModalOpen(false);
        setSelectedSubject(null);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setSelectedSubject(null);
    };

    const handleFinalReviewConfirm = () => {
        setFinalReview(true);
        setIsFinalReviewModalOpen(false);
        setDisplaySubject("English");
    };

    const handleFinalReviewCancel = () => {
        setIsFinalReviewModalOpen(false);
    };

    const handleViewResult = () => {
        setIsLoading(true);
        setLoadingMessage("Please Wait...");

        // Simulate loading sequence
        setTimeout(() => {
            setLoadingMessage("VIEWING YOUR RESULT...");
        }, 1000);

        // Navigate after 2 seconds total delay
        setTimeout(() => {
            navigate("/examinee/ResultPage", {
                state: { allSubjects, allAnswers },
            });
            setIsLoading(false);
        }, 2000);
    };

    const handleSubjectChange = (value) => {
        setDisplaySubject(value);
    };

    // Common modal components to avoid duplication
    const renderSubjectSelectionModal = () => (
        <Modal
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            className="exam-selection-modal"
        >
            <div className="subject-card">
                <Title level={3} className="modal-title">
                    Select Your Subject
                </Title>
                <span className="modal-instruction-text">
                    Select a subject to begin. Each subject is limited to 40
                    minutes, with one subject at a time.
                </span>
                <div className="subject-selection">
                    {availableSubjects.map((subject) => (
                        <Button
                            key={subject}
                            className={`subject-option ${
                                selectedSubject === subject ? "selected" : ""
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
            </div>
        </Modal>
    );

    const renderFinalReviewModal = () => (
        <Modal
            open={isFinalReviewModalOpen}
            onCancel={handleFinalReviewCancel}
            footer={null}
            className="exam-selection-modal"
        >
            <div className="subject-card">
                <Title level={3} className="modal-title">
                    You have completed all subjects.
                </Title>
                <span className="modal-instruction-text">
                    Please review the summary of your progress below before
                    submitting your exam. Once you submit, you will not be able
                    to return or change your answers.
                </span>
                <div className="modal-footer-buttons">
                    <Button
                        onClick={handleFinalReviewCancel}
                        className="modal-cancel-button"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleFinalReviewConfirm}
                        className="modal-confirm-button"
                    >
                        Final Review
                    </Button>
                </div>
            </div>
        </Modal>
    );

    if (finalReview) {
        return (
            <div className="review-page">
                <header className="exam-header">
                    <div className="header-left">
                        <img
                            src="/logo.svg"
                            alt="FSUU Logo"
                            className="exam-logo"
                        />
                        <Title level={2} className="exam-title">
                            FATHER SATURNINO URIOS UNIVERSITY
                        </Title>
                    </div>
                    <div className="time-remaining">
                        <span className="time-label">Time Remaining: </span>
                        <span className="time-countdown">
                            {formatTime(timeLeft)}
                        </span>
                    </div>
                </header>
                <div className="review-content">
                    <div className="final-review-instruction">
                        <Text strong style={{ fontSize: "18px" }}>
                            All Subjects Complete! Here is a summary of your
                            answers before we show your final result. All
                            answers are locked. Click below to view your result.
                        </Text>
                    </div>
                    <div className="subject-box">
                        <Select
                            value={displaySubject}
                            onChange={handleSubjectChange}
                            className="subject-selector"
                            style={{ width: 200 }}
                        >
                            {["English", "Math", "Science"].map((subj) => (
                                <Option key={subj} value={subj}>
                                    {subj}
                                </Option>
                            ))}
                        </Select>
                    </div>
                    <div className="review-table-card">
                        {allSubjects[displaySubject].map((question, index) => (
                            <div key={index} className="review-row">
                                <div className="review-question">
                                    <span className="question-number">
                                        QUESTION {index + 1}.{" "}
                                    </span>
                                    <span className="question-text">
                                        {question.question}
                                    </span>
                                    <div className="answer-section">
                                        {allAnswers[displaySubject][index] !==
                                        null ? (
                                            <span className="answer-text">
                                                Answer:{" "}
                                                <strong>
                                                    {question.type ===
                                                    "Multiple Choice"
                                                        ? question.choices[
                                                              allAnswers[
                                                                  displaySubject
                                                              ][index]
                                                          ]
                                                        : allAnswers[
                                                              displaySubject
                                                          ][index]}
                                                </strong>
                                            </span>
                                        ) : (
                                            <span className="warning-icon">
                                                ⚠️ Unanswered
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="review-navigation">
                        <Button
                            onClick={handleViewResult}
                            className="nav-button proceed"
                            disabled={isLoading}
                        >
                            {isLoading ? loadingMessage : "View Final Result"}
                        </Button>
                    </div>
                </div>
                {renderSubjectSelectionModal()}
                {renderFinalReviewModal()}
            </div>
        );
    }

    return (
        <div className="review-page">
            <header className="exam-header">
                <div className="header-left">
                    <img
                        src="/logo.svg"
                        alt="FSUU Logo"
                        className="exam-logo"
                    />
                    <Title level={2} className="exam-title">
                        FATHER SATURNINO URIOS UNIVERSITY
                    </Title>
                </div>
                <div className="time-remaining">
                    <span className="time-label">Time Remaining: </span>
                    <span className="time-countdown">
                        {formatTime(timeLeft)}
                    </span>
                </div>
            </header>
            <div className="review-content">
                <div className="subject-box">
                    <Title level={2} className="subject-title-box">
                        {subject.toUpperCase()}
                    </Title>
                </div>
                {unansweredCount > 0 && (
                    <div className="warning-message">
                        <span className="warning-icon">⚠️</span>
                        You have left {unansweredCount} question
                        {unansweredCount > 1 ? "s" : ""} unanswered
                    </div>
                )}
                <div className="review-table-card">
                    {questions.map((question, index) => (
                        <div key={index} className="review-row">
                            <div className="review-question">
                                <span className="question-number">
                                    QUESTION {index + 1}.{" "}
                                </span>
                                <span className="question-text">
                                    {question.question}
                                </span>
                                <div className="answer-section">
                                    {answers[index] !== null ? (
                                        <span className="answer-text">
                                            Answer:{" "}
                                            <strong>
                                                {question.type ===
                                                "Multiple Choice"
                                                    ? question.choices[
                                                          answers[index]
                                                      ]
                                                    : answers[index]}
                                            </strong>
                                        </span>
                                    ) : (
                                        <span className="warning-icon">
                                            ⚠️ Unanswered
                                        </span>
                                    )}
                                </div>
                            </div>
                            <Button
                                className="edit-button"
                                onClick={() => onEdit(index)}
                            >
                                Edit
                            </Button>
                        </div>
                    ))}
                </div>
                <div className="review-navigation">
                    <Button
                        onClick={() => onEdit(0)}
                        className="nav-button back"
                    >
                        Back
                    </Button>
                    <Button
                        onClick={handleProceed}
                        className="nav-button proceed"
                    >
                        {completedSubjects.length >= 2
                            ? "Review All Subjects"
                            : "Proceed to Next Subject"}
                    </Button>
                </div>
            </div>
            {renderSubjectSelectionModal()}
            {renderFinalReviewModal()}
        </div>
    );
};

export default ReviewPage;
