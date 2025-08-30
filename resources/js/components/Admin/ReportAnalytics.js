import React, { useState, useEffect } from "react";
import {
    Layout,
    Card,
    Table,
    Button,
    Space,
    theme,
    DatePicker,
    Typography,
    Input,
    Row,
    Col,
    Modal,
    Progress,
} from "antd";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faUser, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import {
    Chart as ChartJS,
    BarElement,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    Title as ChartTitle,
    Tooltip,
    Legend,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import { saveAs } from "file-saver";
import moment from "moment";
import Sidebar from "../Sidebar";
import "../../../sass/Admin/reportAnalytics.scss";

ChartJS.register(
    BarElement,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    ChartTitle,
    Tooltip,
    Legend
);

const { Header, Sider, Content } = Layout;
const { Text, Title: TypographyTitle } = Typography; // Renamed to avoid conflict
const { RangePicker } = DatePicker;
const { Search } = Input;

const ReportAnalytics = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [isViewModalVisible, setIsViewModalVisible] = useState(false);
    const [selectedResult, setSelectedResult] = useState(null);
    const [chartData, setChartData] = useState(null); // State for chart data
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Mock data with additional fields for modal
    const courses = [
        "Accountancy",
        "Arts and Sciences",
        "Business Administration",
        "Criminal Justice Education",
        "Computer Studies",
        "Engineering and Technology",
        "Nursing",
    ];

    const courseColors = [
        "#1890ff",
        "#13c2c2",
        "#fadb14",
        "#f5222d",
        "#722ed1",
        "#eb2f96",
        "#52c41a",
    ];

    const initialExamineeData = [
        {
            key: "1",
            name: "John Doe",
            email: "john.doe@example.com",
            examDate: "2025-07-15",
            examTime: "9:00 AM - 12:00 PM",
            mostRecommendedCourse: "Accountancy",
            standardScores: [
                {
                    subject: "Math",
                    ss: 90,
                    pr: 92,
                    sn: 8,
                    remarks: "Excellent",
                },
                { subject: "Science", ss: 85, pr: 88, sn: 7, remarks: "Good" },
                { subject: "English", ss: 80, pr: 85, sn: 7, remarks: "Good" },
            ],
            recommendations: [
                { course: "Accountancy", compatibility: 95 },
                { course: "Business Administration", compatibility: 90 },
                { course: "Computer Studies", compatibility: 85 },
            ],
            chosenCourses: [
                { course: "Accountancy", compatibility: 92 },
                { course: "Business Administration", compatibility: 88 },
                { course: "Computer Studies", compatibility: 85 },
            ],
        },
        {
            key: "2",
            name: "Jane Smith",
            email: "jane.smith@example.com",
            examDate: "2025-07-16",
            examTime: "1:00 PM - 4:00 PM",
            mostRecommendedCourse: "Nursing",
            standardScores: [
                {
                    subject: "Math",
                    ss: 95,
                    pr: 96,
                    sn: 9,
                    remarks: "Outstanding",
                },
                {
                    subject: "Science",
                    ss: 90,
                    pr: 92,
                    sn: 8,
                    remarks: "Excellent",
                },
                {
                    subject: "English",
                    ss: 88,
                    pr: 90,
                    sn: 8,
                    remarks: "Excellent",
                },
            ],
            recommendations: [
                { course: "Nursing", compatibility: 97 },
                { course: "Arts and Sciences", compatibility: 92 },
                { course: "Teacher Education", compatibility: 88 },
            ],
            chosenCourses: [
                { course: "Nursing", compatibility: 95 },
                { course: "Arts and Sciences", compatibility: 90 },
                { course: "Teacher Education", compatibility: 87 },
            ],
        },
        {
            key: "3",
            name: "Alice Johnson",
            email: "alice.johnson@example.com",
            examDate: "2025-07-17",
            examTime: "9:00 AM - 12:00 PM",
            mostRecommendedCourse: "Arts and Sciences",
            standardScores: [
                { subject: "Math", ss: 80, pr: 85, sn: 7, remarks: "Good" },
                { subject: "Science", ss: 82, pr: 87, sn: 7, remarks: "Good" },
                {
                    subject: "English",
                    ss: 75,
                    pr: 80,
                    sn: 6,
                    remarks: "Satisfactory",
                },
            ],
            recommendations: [
                { course: "Arts and Sciences", compatibility: 90 },
                { course: "Business Administration", compatibility: 85 },
                { course: "Criminal Justice Education", compatibility: 80 },
            ],
            chosenCourses: [
                { course: "Arts and Sciences", compatibility: 88 },
                { course: "Business Administration", compatibility: 85 },
                { course: "Criminal Justice Education", compatibility: 82 },
            ],
        },
    ];

    const [examineeData, setExamineeData] = useState(initialExamineeData);

    // Simulate real-time data updates
    useEffect(() => {
        const interval = setInterval(() => {
            setExamineeData((prevData) =>
                prevData.map((item) => ({
                    ...item,
                    // Simulate slight changes in mostRecommendedCourse
                    mostRecommendedCourse:
                        Math.random() > 0.8
                            ? courses[
                                  Math.floor(Math.random() * courses.length)
                              ]
                            : item.mostRecommendedCourse,
                }))
            );
        }, 5000); // Update every 5 seconds

        return () => clearInterval(interval); // Cleanup on unmount
    }, [courses]);

    let filteredData = examineeData;

    if (searchText) {
        filteredData = filteredData.filter(
            (item) =>
                item.name.toLowerCase().includes(searchText.toLowerCase()) ||
                item.email.toLowerCase().includes(searchText.toLowerCase())
        );
    }

    if (startDate || endDate) {
        filteredData = filteredData.filter((item) => {
            const date = moment(item.examDate);
            return (
                (!startDate || date.isSameOrAfter(startDate, "day")) &&
                (!endDate || date.isSameOrBefore(endDate, "day"))
            );
        });
    }

    const total = filteredData.length;

    const courseCounts = {};
    filteredData.forEach((item) => {
        const course = item.mostRecommendedCourse;
        if (course) {
            courseCounts[course] = (courseCounts[course] || 0) + 1;
        }
    });

    const labels = courses;
    const counts = labels.map((label) => courseCounts[label] || 0);
    const percentages = counts.map((count) =>
        total > 0 ? (count / total) * 100 : 0
    );

    // Update chart data
    useEffect(() => {
        setChartData({
            labels,
            datasets: [
                {
                    type: "bar",
                    label: "Number of Examinees",
                    data: counts,
                    backgroundColor: courseColors,
                    yAxisID: "y",
                    order: 2,
                },
                {
                    type: "line",
                    label: "Percentage",
                    data: percentages,
                    borderColor: "#ff7300",
                    backgroundColor: "rgba(255, 115, 0, 0.2)",
                    fill: true,
                    tension: 0.4,
                    yAxisID: "y1",
                    order: 1,
                    animation: {
                        duration: 2000,
                        easing: "easeInOutQuad",
                        loop: false,
                        onProgress: (animation) => {
                            const chart = animation.chart;
                            const datasetIndex = chart.data.datasets.findIndex(
                                (ds) => ds.type === "line"
                            );
                            chart
                                .getDatasetMeta(datasetIndex)
                                .data.forEach((point, index) => {
                                    point.active =
                                        animation.currentStep /
                                            animation.numSteps >
                                        index / chart.data.labels.length;
                                });
                        },
                    },
                },
            ],
        });
    }, [examineeData, searchText, startDate, endDate]);

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                display: true,
                position: "top",
                title: {
                    display: true,
                    text: "Analytical",
                    font: {
                        family: "Montserrat, sans-serif",
                        size: 14,
                        weight: "bold",
                    },
                    color: "#333",
                    padding: 10,
                },
                labels: {
                    font: {
                        family: "Montserrat, sans-serif",
                        size: 12,
                    },
                },
            },
            title: {
                display: true,
                text: "Course Recommendations (Count and Percentage)",
                font: {
                    family: "Montserrat, sans-serif",
                    size: 16,
                    weight: "600",
                },
                color: "#333",
            },
        },
        scales: {
            x: {
                stacked: false,
                title: {
                    display: true,
                    text: "Courses",
                    font: {
                        family: "Montserrat, sans-serif",
                        size: 12,
                    },
                },
            },
            y: {
                type: "linear",
                display: true,
                position: "left",
                title: {
                    display: true,
                    text: "Count",
                    font: {
                        family: "Montserrat, sans-serif",
                        size: 12,
                    },
                },
            },
            y1: {
                type: "linear",
                display: true,
                position: "right",
                title: {
                    display: true,
                    text: "Percentage (%)",
                    font: {
                        family: "Montserrat, sans-serif",
                        size: 12,
                    },
                },
                grid: {
                    drawOnChartArea: false,
                },
            },
        },
        animation: {
            duration: 2000,
            easing: "easeInOutQuad",
        },
    };

    const topExamineeData = filteredData
        .sort((a, b) => moment(b.examDate).unix() - moment(a.examDate).unix())
        .slice(0, 3)
        .map((item, index) => ({
            key: `${index + 1}`,
            name: item.name,
            rating: "High",
        }));

    const topExamineeColumns = [
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Rating", dataIndex: "rating", key: "rating" },
    ];

    const examineeColumns = [
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Button
                    type="link"
                    icon={<FontAwesomeIcon icon={faEye} />}
                    onClick={() => handleView(record)}
                />
            ),
        },
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Email", dataIndex: "email", key: "email" },
        { title: "Exam Date", dataIndex: "examDate", key: "examDate" },
        { title: "Exam Time", dataIndex: "examTime", key: "examTime" },
        {
            title: "Most Recommended Course",
            dataIndex: "mostRecommendedCourse",
            key: "mostRecommendedCourse",
        },
    ];

    const handleExport = () => {
        const csvContent = [
            "Top Examinees",
            "Name,Rating",
            ...topExamineeData.map((item) => `${item.name},${item.rating}`),
            "",
            "Examinee Data",
            "Name,Email,Exam Date,Exam Time,Most Recommended Course",
            ...filteredData.map(
                (item) =>
                    `${item.name},${item.email},${item.examDate},${item.examTime},${item.mostRecommendedCourse}`
            ),
            "",
            `Total Applicants,${total}`,
        ].join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;",
        });
        saveAs(blob, "exam_results_report.csv");
    };

    const handleDateRangeChange = (dates) => {
        setStartDate(dates ? dates[0] : null);
        setEndDate(dates ? dates[1] : null);
    };

    const handleView = (result) => {
        setSelectedResult(result);
        setIsViewModalVisible(true);
    };

    // Score Standardization columns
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

    // Course Recommendation columns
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

    // Chosen Courses columns
    const chosenColumns = [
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
        <Layout style={{ minHeight: "100vh" }}>
            <Sider trigger={null} collapsible collapsed={collapsed}>
                <Sidebar />
            </Sider>
            <Layout>
                <Header
                    style={{
                        padding: 0,
                        background: colorBgContainer,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <Button
                        type="text"
                        icon={
                            collapsed ? (
                                <MenuUnfoldOutlined />
                            ) : (
                                <MenuFoldOutlined />
                            )
                        }
                        onClick={() => setCollapsed(!collapsed)}
                        style={{ fontSize: "16px", width: 64, height: 64 }}
                    />
                    <Text style={{ marginRight: 24 }}>
                        {moment().format("MMMM D, YYYY")}
                    </Text>
                </Header>
                <Content
                    style={{
                        margin: "24px 16px",
                        padding: 24,
                        minHeight: 280,
                        background: colorBgContainer,
                        borderRadius: borderRadiusLG,
                    }}
                >
                    <h3>Reports</h3>
                    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                        <Col xs={24}>
                            <Space
                                direction="horizontal"
                                size="middle"
                                style={{
                                    width: "100%",
                                    justifyContent: "space-between",
                                }}
                            >
                                <Space>
                                    <Search
                                        placeholder="Search by name or email"
                                        onChange={(e) =>
                                            setSearchText(e.target.value)
                                        }
                                        style={{ width: 200 }}
                                    />
                                    <RangePicker
                                        onChange={handleDateRangeChange}
                                    />
                                </Space>
                                <Button
                                    className="export-button"
                                    onClick={handleExport}
                                >
                                    Export as CSV
                                </Button>
                            </Space>
                        </Col>
                    </Row>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={12} md={8}>
                            <Card title="Total Applicants" variant="outlined">
                                <Text strong>{total}</Text>
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={16}>
                            <Card title="Top Examinees" variant="outlined">
                                <Table
                                    columns={topExamineeColumns}
                                    dataSource={topExamineeData}
                                    pagination={false}
                                    size="small"
                                />
                            </Card>
                        </Col>
                    </Row>
                    <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                        <Col xs={24}>
                            <Card
                                title="Course Recommendations"
                                variant="outlined"
                            >
                                <div className="chart-wrapper">
                                    <div className="chart-container">
                                        {chartData && (
                                            <Chart
                                                data={chartData}
                                                options={chartOptions}
                                            />
                                        )}
                                    </div>
                                    <div className="course-legend">
                                        <TypographyTitle level={5}>
                                            Course Recommendation
                                        </TypographyTitle>
                                        {courses.map((course, index) => (
                                            <div
                                                key={index}
                                                className="legend-item"
                                            >
                                                <span
                                                    className="color-indicator"
                                                    style={{
                                                        backgroundColor:
                                                            courseColors[index],
                                                    }}
                                                ></span>
                                                <Text>{course}</Text>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </Card>
                        </Col>
                    </Row>
                    <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                        <Col xs={24}>
                            <Card title="Examinee Data" variant="outlined">
                                <Table
                                    columns={examineeColumns}
                                    dataSource={filteredData}
                                    pagination={{ pageSize: 10 }}
                                    size="small"
                                />
                            </Card>
                        </Col>
                    </Row>
                    <Modal
                        title="Result Summary"
                        open={isViewModalVisible}
                        onCancel={() => setIsViewModalVisible(false)}
                        footer={[
                            <Button
                                key="close"
                                onClick={() => setIsViewModalVisible(false)}
                            >
                                Close
                            </Button>,
                        ]}
                        width={800}
                    >
                        {selectedResult && (
                            <div className="view-modal">
                                <Row gutter={[16, 16]}>
                                    <Col span={12}>
                                        <div className="info-box">
                                            <Space direction="vertical">
                                                <Space>
                                                    <FontAwesomeIcon
                                                        icon={faUser}
                                                    />
                                                    <Text strong>
                                                        {selectedResult.name}
                                                    </Text>
                                                </Space>
                                                <Space>
                                                    <FontAwesomeIcon
                                                        icon={faEnvelope}
                                                    />
                                                    <Text>
                                                        {selectedResult.email}
                                                    </Text>
                                                </Space>
                                            </Space>
                                        </div>
                                    </Col>
                                    <Col
                                        span={12}
                                        style={{ textAlign: "right" }}
                                    >
                                        <Text strong>Exam Date: </Text>
                                        <Text>{selectedResult.examDate}</Text>
                                    </Col>
                                </Row>
                                <div className="score-box">
                                    <TypographyTitle
                                        level={5}
                                        className="box-header"
                                    >
                                        Score Standardization
                                    </TypographyTitle>
                                    <Table
                                        columns={scoreColumns}
                                        dataSource={
                                            selectedResult.standardScores
                                        }
                                        pagination={false}
                                        size="small"
                                    />
                                    <p>
                                        <strong>Composite Average: </strong>
                                        {(
                                            selectedResult.standardScores.reduce(
                                                (sum, s) => sum + s.ss,
                                                0
                                            ) /
                                            selectedResult.standardScores.length
                                        ).toFixed(2)}
                                    </p>
                                </div>
                                <div className="recommendation-box">
                                    <TypographyTitle
                                        level={5}
                                        className="box-header"
                                    >
                                        Course Recommendation
                                    </TypographyTitle>
                                    <Table
                                        columns={recommendationColumns}
                                        dataSource={
                                            selectedResult.recommendations
                                        }
                                        pagination={false}
                                        size="small"
                                    />
                                </div>
                                <div className="chosen-box">
                                    <TypographyTitle
                                        level={5}
                                        className="box-header"
                                    >
                                        Top 3 Chosen Courses
                                    </TypographyTitle>
                                    <Table
                                        columns={chosenColumns}
                                        dataSource={
                                            selectedResult.chosenCourses
                                        }
                                        pagination={false}
                                        size="small"
                                    />
                                </div>
                            </div>
                        )}
                    </Modal>
                </Content>
            </Layout>
        </Layout>
    );
};

export default ReportAnalytics;
