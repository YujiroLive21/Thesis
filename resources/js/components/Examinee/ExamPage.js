import React, { useState, useEffect } from "react";
import { Button, Progress, Typography, Modal, Input } from "antd";
import { useLocation } from "react-router-dom";
import ReviewPage from "./ReviewPage";
import "../../../sass/Examinee/ExamPage.scss";

const { Title } = Typography;

const ExamPage = () => {
    const location = useLocation();
    const {
        currentSubject: initialSubject = "English",
        completedSubjects = [],
    } = location.state || {};

    const subjects = {
        English: [
            {
                type: "Multiple Choice",
                question: 'What is the synonym of the word "Small"?',
                choices: ["Large", "Small", "Thin", "Long"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question: "The capital of France is _.",
                correctAnswer: "Paris",
                answer: null,
            },
            {
                type: "Essay",
                question:
                    "Write an essay about the importance of education in 200 words.",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: 'What is the opposite of "Happy"?',
                choices: ["Sad", "Joyful", "Excited", "Calm"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question: "The largest ocean is the _.",
                correctAnswer: "Pacific",
                answer: null,
            },
            {
                type: "Essay",
                question: "Describe your favorite book in 150 words.",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "Which color is the sky?",
                choices: ["Green", "Blue", "Red", "Yellow"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question: "The capital of Japan is _.",
                correctAnswer: "Tokyo",
                answer: null,
            },
            {
                type: "Essay",
                question: "Explain the importance of friendship in 200 words.",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What is 2 + 3?",
                choices: ["4", "5", "6", "7"],
                answer: null,
            },
        ],
        Math: [
            {
                type: "Multiple Choice",
                question: "What is 5 + 7?",
                choices: ["10", "11", "12", "13"],
                answer: null,
            },
            {
                type: "Problem Solving",
                question: "Solve: x^2 - 9 = 0",
                correctFormula: "x^2 = 9",
                correctAnswer: "x = 3, -3",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What is 10 - 4?",
                choices: ["5", "6", "7", "8"],
                answer: null,
            },
            {
                type: "Problem Solving",
                question: "Solve: 2x + 3 = 7",
                correctFormula: "2x = 4",
                correctAnswer: "x = 2",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What is 6 * 3?",
                choices: ["15", "18", "21", "24"],
                answer: null,
            },
            {
                type: "Problem Solving",
                question: "Solve: x / 2 = 5",
                correctFormula: "x = 10",
                correctAnswer: "x = 10",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What is 15 / 3?",
                choices: ["3", "4", "5", "6"],
                answer: null,
            },
            {
                type: "Problem Solving",
                question: "Solve: 3x - 6 = 9",
                correctFormula: "3x = 15",
                correctAnswer: "x = 5",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What is 8 + 9?",
                choices: ["15", "16", "17", "18"],
                answer: null,
            },
            {
                type: "Problem Solving",
                question: "Solve: x^2 - 16 = 0",
                correctFormula: "x^2 = 16",
                correctAnswer: "x = 4, -4",
                answer: null,
            },
        ],
        Science: [
            {
                type: "Multiple Choice",
                question: "Which planet is known as the Red Planet?",
                choices: ["Earth", "Mars", "Jupiter", "Venus"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question: "The chemical symbol for water is _.",
                correctAnswer: "H2O",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What gas do plants absorb from the air?",
                choices: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Helium"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question: "The human body’s largest organ is the _.",
                correctAnswer: "Skin",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What is the boiling point of water?",
                choices: ["90°C", "100°C", "110°C", "120°C"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question: "The primary source of energy for Earth is the _.",
                correctAnswer: "Sun",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: 'Which element has the symbol "O"?',
                choices: ["Oxygen", "Gold", "Iron", "Silver"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question:
                    "The process of converting light into energy in plants is called _.",
                correctAnswer: "Photosynthesis",
                answer: null,
            },
            {
                type: "Multiple Choice",
                question: "What is the largest mammal?",
                choices: ["Elephant", "Blue Whale", "Giraffe", "Hippopotamus"],
                answer: null,
            },
            {
                type: "Fill in the Blank",
                question: "The study of living organisms is called _.",
                correctAnswer: "Biology",
                answer: null,
            },
        ],
    };

    const [currentSubject, setCurrentSubject] = useState(initialSubject);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({
        English: Array(subjects.English.length).fill(null),
        Math: Array(subjects.Math.length).fill(null),
        Science: Array(subjects.Science.length).fill(null),
    });
    const [timeLeft, setTimeLeft] = useState(40 * 60);
    const [showCompleteModal, setShowCompleteModal] = useState(false);
    const [isExamCompleted, setIsExamCompleted] = useState(false);
    const [showReviewPage, setShowReviewPage] = useState(false);
    const [editedQuestionIndex, setEditedQuestionIndex] = useState(null);
    const [completedSubjectsState, setCompletedSubjectsState] =
        useState(completedSubjects);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) =>
                prev > 0 ? prev - 1 : (setIsExamCompleted(true), 0)
            );
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleChoiceSelect = (choiceIndex) => {
        const updatedAnswers = { ...answers };
        updatedAnswers[currentSubject][currentQuestionIndex] = choiceIndex;
        setAnswers(updatedAnswers);
    };

    const handleAnswerInput = (e) => {
        const value = e.target.value;
        const updatedAnswers = { ...answers };
        updatedAnswers[currentSubject][currentQuestionIndex] = value;
        setAnswers(updatedAnswers);
    };

    const handleNext = () => {
        if (currentQuestionIndex < subjects[currentSubject].length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else if (!isExamCompleted) {
            setShowCompleteModal(true);
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handleReview = () => {
        setShowCompleteModal(false);
        setShowReviewPage(true);
    };

    const handleProceed = (nextSubject) => {
        const subjectOrder = ["English", "Math", "Science"];
        if (nextSubject) {
            setCompletedSubjectsState([
                ...completedSubjectsState,
                currentSubject,
            ]);
            setCurrentSubject(nextSubject);
            setCurrentQuestionIndex(0);
            setShowReviewPage(false);
            setShowCompleteModal(false);
            setTimeLeft(40 * 60);
        } else if (
            completedSubjectsState.length + 1 >= subjectOrder.length &&
            !nextSubject
        ) {
            setIsExamCompleted(true);
            setShowCompleteModal(true);
        }
    };

    const handleEditQuestion = (index) => {
        if (index === null) {
            // Return to exam page without changing question
            setShowReviewPage(false);
            setEditedQuestionIndex(null);
        } else {
            setEditedQuestionIndex(index);
            setCurrentQuestionIndex(index);
            setShowReviewPage(false);
        }
    };

    const handleComplete = () => {
        if (currentQuestionIndex === subjects[currentSubject].length - 1) {
            setShowCompleteModal(true);
        } else {
            setShowReviewPage(true);
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    const progressPercent =
        ((currentQuestionIndex + 1) / subjects[currentSubject].length) * 100;

    const currentQuestion = subjects[currentSubject][currentQuestionIndex];

    if (showReviewPage) {
        return (
            <ReviewPage
                subject={currentSubject}
                questions={subjects[currentSubject]}
                answers={answers[currentSubject]}
                onEdit={handleEditQuestion}
                onProceed={handleProceed}
                timeLeft={timeLeft}
                formatTime={formatTime}
                completedSubjects={completedSubjectsState}
                setCompletedSubjects={setCompletedSubjectsState}
                allSubjects={subjects}
                allAnswers={answers}
            />
        );
    }

    return (
        <div className="exam-page">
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
                    <span className="time-label">Time remaining: </span>
                    <span className="time-countdown">
                        {formatTime(timeLeft)}
                    </span>
                </div>
            </header>
            <div className="exam-content">
                <Title level={1} className="subject-title">
                    {currentSubject.toUpperCase()}
                </Title>
                <Progress
                    percent={progressPercent}
                    showInfo={false}
                    strokeColor="#001B60"
                    className="progress-bar"
                />
                <div className="question-card">
                    <p className="question-number">
                        Question {currentQuestionIndex + 1} of{" "}
                        {subjects[currentSubject].length}
                    </p>
                    <div className="question-text">
                        {currentQuestion.question}
                    </div>
                    {currentQuestion.type === "Multiple Choice" && (
                        <div className="choices">
                            {currentQuestion.choices.map((choice, index) => (
                                <div
                                    key={index}
                                    className={`choice ${
                                        answers[currentSubject][
                                            currentQuestionIndex
                                        ] === index
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() => handleChoiceSelect(index)}
                                >
                                    <div className="choice-left"></div>
                                    <div className="choice-text">{choice}</div>
                                    <div className="choice-circle">
                                        {answers[currentSubject][
                                            currentQuestionIndex
                                        ] === index && (
                                            <div className="circle-filled"></div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {currentQuestion.type === "Fill in the Blank" && (
                        <Input
                            placeholder="Enter your answer"
                            value={
                                answers[currentSubject][currentQuestionIndex] ||
                                ""
                            }
                            onChange={handleAnswerInput}
                            className="fill-in-blank-input"
                        />
                    )}
                    {currentQuestion.type === "Essay" && (
                        <Input.TextArea
                            rows={4}
                            placeholder="Write your essay here"
                            value={
                                answers[currentSubject][currentQuestionIndex] ||
                                ""
                            }
                            onChange={handleAnswerInput}
                            className="essay-input"
                        />
                    )}
                    {currentQuestion.type === "Problem Solving" && (
                        <Input.TextArea
                            rows={4}
                            placeholder="Enter your solution"
                            value={
                                answers[currentSubject][currentQuestionIndex] ||
                                ""
                            }
                            onChange={handleAnswerInput}
                            className="problem-solving-input"
                        />
                    )}
                    <div className="exam-navigation">
                        <Button
                            className="nav-button prev"
                            onClick={handlePrevious}
                            disabled={currentQuestionIndex === 0}
                        >
                            ← Previous
                        </Button>
                        <Button
                            className="nav-button next"
                            onClick={
                                editedQuestionIndex === currentQuestionIndex
                                    ? handleComplete
                                    : handleNext
                            }
                            disabled={
                                isExamCompleted ||
                                (currentQuestionIndex ===
                                    subjects[currentSubject].length - 1 &&
                                    timeLeft === 0)
                            }
                        >
                            {editedQuestionIndex === currentQuestionIndex
                                ? "Complete"
                                : currentQuestionIndex ===
                                  subjects[currentSubject].length - 1
                                ? "Submit Subject"
                                : "Next →"}
                        </Button>
                    </div>
                </div>
            </div>
            <Modal
                title={
                    <div
                        style={{
                            background: "#001B60",
                            color: "#fff",
                            padding: "16px",
                            textAlign: "center",
                        }}
                    >
                        {isExamCompleted
                            ? "EXAM COMPLETED!"
                            : `${currentSubject.toUpperCase()} SECTION COMPLETE!`}
                    </div>
                }
                open={showCompleteModal}
                onOk={
                    isExamCompleted
                        ? () => setShowCompleteModal(false)
                        : handleReview
                }
                onCancel={() => setShowCompleteModal(false)}
                okText={isExamCompleted ? "Finish" : "Review Subject"}
                cancelText="Cancel"
                okButtonProps={{
                    className: "modal-button review",
                    style: { background: "#001B60", color: "#fff" },
                }}
                cancelButtonProps={{ className: "modal-button cancel" }}
            >
                <p
                    style={{
                        fontFamily: "Poppins, sans-serif",
                        fontSize: "18px",
                        textAlign: "center",
                        margin: "20px 0",
                    }}
                >
                    {isExamCompleted
                        ? "Thank you for completing the exam!"
                        : "PLEASE REVIEW AND MAKE SURE EVERYTHING LOOKS CORRECT"}
                </p>
            </Modal>
        </div>
    );
};

export default ExamPage;
