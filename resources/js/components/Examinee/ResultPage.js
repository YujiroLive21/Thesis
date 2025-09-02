import React from "react";
import { Table, Typography, Progress } from "antd";
import { useLocation } from "react-router-dom";
import "../../../sass/Examinee/ResultPage.scss";

const { Title } = Typography;

const ResultPage = () => {
    const location = useLocation();
    const { allSubjects, allAnswers } = location.state || {};

    const calculateResultSummary = () => {
        const summary = {
            name: "Examinee Name", // Replace with actual user data
            email: "examinee@example.com", // Replace with actual user data
            examDate: "2025-08-07",
            totalScore: 0,
            standardScores: [],
            recommendations: [],
            chosenCourses: [],
        };

        Object.keys(allSubjects).forEach((subject) => {
            const questions = allSubjects[subject];
            const answers = allAnswers[subject];
            let correctCount = 0;
            questions.forEach((q, index) => {
                if (
                    q.type === "Multiple Choice" &&
                    q.choices[answers[index]] === q.correctAnswer
                ) {
                    correctCount++;
                } else if (
                    q.type === "Fill in the Blank" &&
                    answers[index]?.toLowerCase() ===
                        q.correctAnswer?.toLowerCase()
                ) {
                    correctCount++;
                }
            });
            const score = (correctCount / questions.length) * 100;
            summary.totalScore += score / 3;
            summary.standardScores.push({
                subject,
                ss: score,
                pr: score + 5,
                sn: Math.floor(score / 10) || 1,
                remarks:
                    score >= 90
                        ? "Excellent"
                        : score >= 80
                        ? "Good"
                        : "Satisfactory",
            });
        });

        summary.recommendations = [
            { course: "Computer Science", compatibility: 95 },
            { course: "Data Science", compatibility: 90 },
            { course: "Engineering", compatibility: 85 },
        ];
        summary.chosenCourses = [
            { course: "Computer Science", compatibility: 92 },
            { course: "Information Technology", compatibility: 88 },
            { course: "Mathematics", compatibility: 85 },
        ];

        return summary;
    };

    const resultSummary = calculateResultSummary();
    const formattedDate = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    const summaryColumns = [
        {
            title: "Details",
            dataIndex: "details",
            key: "details",
            width: "100%",
        },
    ];

    const summaryData = [
        { key: "1", details: resultSummary.name },
        { key: "2", details: resultSummary.email },
        { key: "3", details: formattedDate },
        { key: "4", details: `${resultSummary.totalScore.toFixed(2)}%` },
    ];

    const scoreColumns = [
        { title: "Subject", dataIndex: "subject", key: "subject" },
        { title: "Standard Score", dataIndex: "ss", key: "ss" },
        {
            title: "Percentile Rank (%)",
            dataIndex: "pr",
            key: "pr",
            render: (pr) => `${pr}%`,
        },
        { title: "Stanine Score", dataIndex: "sn", key: "sn" },
        { title: "Remarks", dataIndex: "remarks", key: "remarks" },
    ];

    const recommendationColumns = [
        { title: "Course", dataIndex: "course", key: "course" },
        {
            title: "Compatibility",
            dataIndex: "compatibility",
            key: "compatibility",
            render: (c) => (
                <Progress
                    percent={c}
                    showInfo={true}
                    strokeColor="#001B60"
                    format={(percent) => (
                        <span className="progress-text">{percent}%</span>
                    )}
                />
            ),
        },
    ];

    return (
        <div className="result-page">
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
            </header>
            <div className="result-content">
                <Title level={3} className="summary-title">
                    SUMMARY RESULT
                </Title>
                <div className="summary-section">
                    <Table
                        columns={summaryColumns}
                        dataSource={summaryData}
                        pagination={false}
                        size="middle"
                        bordered
                        className="summary-table"
                    />
                </div>
                <div className="result-section">
                    <div className="result-box">
                        <Title level={5} className="box-header">
                            Score Standardization
                        </Title>
                        <Table
                            columns={scoreColumns}
                            dataSource={resultSummary.standardScores}
                            pagination={false}
                            size="small"
                            bordered
                            className="data-table"
                        />
                    </div>
                    <div className="result-box">
                        <Title level={5} className="box-header">
                            Course Recommendations
                        </Title>
                        <Table
                            columns={recommendationColumns}
                            dataSource={resultSummary.recommendations}
                            pagination={false}
                            size="small"
                            bordered
                            className="data-table"
                        />
                    </div>
                    <div className="result-box">
                        <Title level={5} className="box-header">
                            Top 3 Chosen Courses
                        </Title>
                        <Table
                            columns={recommendationColumns}
                            dataSource={resultSummary.chosenCourses}
                            pagination={false}
                            size="small"
                            bordered
                            className="data-table"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultPage;
