import React, { useState, useEffect } from "react";
import { Table, Typography, Progress } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useLocation } from "react-router-dom";
import "../../../sass/Examinee/ResultPage.scss";

const { Title, Text } = Typography;

const ResultPage = () => {
    const location = useLocation();
    const { allSubjects, allAnswers } = location.state || {};
    const [isLoading, setIsLoading] = useState(true);
    const [loadingMessage, setLoadingMessage] = useState("Please Wait...");

    useEffect(() => {
        setTimeout(() => {
            setLoadingMessage("VIEWING YOUR RESULT...");
        }, 1000);

        setTimeout(() => {
            setIsLoading(false);
        }, 2000);
    }, []);

    const calculateResultSummary = () => {
        const summary = {
            name: "Examinee Name", // Replace with actual user data
            email: "examinee@example.com", // Replace with actual user data
            examDate: "2025-08-07",
            totalScore: 0,
            standardScores: [],
            oslat: { score: 0, percentile: 0, remarks: "" },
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

        summary.oslat = {
            score: summary.totalScore,
            percentile: summary.totalScore + 5,
            remarks: "Strong Performance",
        };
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
    }); // e.g., "Thursday, Aug 7, 2025" at 05:10 PM PST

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

    const oslatColumns = [
        { title: "Score", dataIndex: "score", key: "score" },
        {
            title: "Percentile (%)",
            dataIndex: "percentile",
            key: "percentile",
            render: (p) => `${p}%`,
        },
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

    if (isLoading) {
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
                <div className="loading-content">
                    <div className="loading-circle"></div>
                    <Text strong style={{ color: "#fff", fontSize: "18px" }}>
                        {loadingMessage}
                    </Text>
                </div>
            </div>
        );
    }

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
                            OSLAT Results
                        </Title>
                        <Table
                            columns={oslatColumns}
                            dataSource={[resultSummary.oslat]}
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
