import React, { useState } from "react";
import { Button, Layout, theme, Card, Col, Row, Table, Typography } from "antd";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
} from "chart.js";
import Sidebar from "../Sidebar";
import "../../../sass/Admin/dashboard.scss";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

// Fake data
const dashboardData = {
    totalExaminees: 150,
    unfinishedExams: 12,
    examsTakenToday: 20,
    currentDate: "July 19, 2025",
};

const recentExaminees = [
    { key: "1", name: "John Doe", date: "2025-07-19", score: 85 },
    { key: "2", name: "Jane Smith", date: "2025-07-19", score: 92 },
    { key: "3", name: "Mark Johnson", date: "2025-07-18", score: 78 },
];

const todayExaminees = [
    { key: "1", name: "John Doe", time: "9:00 AM" },
    { key: "2", name: "Jane Smith", time: "9:30 AM" },
    { key: "3", name: "Alice Brown", time: "10:00 AM" },
];

const examSchedule = [
    {
        key: "1",
        timeSlot: "9:00 AM - 10:00 AM",
        examineeCount: 2,
        proctor: "Dr. Lee",
    },
    {
        key: "2",
        timeSlot: "11:00 AM - 12:00 PM",
        examineeCount: 1,
        proctor: "Prof. Cruz",
    },
];

const courseData = [
    { course: "Accountancy", count: 30 },
    { course: "Business Administration", count: 25 },
    { course: "Arts and Sciences", count: 20 },
    { course: "Criminal Justice Education", count: 15 },
    { course: "Computer Studies", count: 22 },
    { course: "Engineering and Technology", count: 18 },
    { course: "Nursing", count: 28 },
    { course: "Teacher Education", count: 12 },
];

const Dashboard = () => {
    const [collapsed, setCollapsed] = useState(false);
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Chart.js configuration with color coding
    const chartData = {
        labels: courseData.map((item) => item.course),
        datasets: [
            {
                label: "Recommendation Count",
                data: courseData.map((item) => item.count),
                backgroundColor: [
                    "#1890ff", // Accountancy
                    "#13c2c2", // Business Administration
                    "#52c41a", // Arts and Sciences
                    "#eb2f96", // Criminal Justice
                    "#fa8c16", // Computer Studies
                    "#722ed1", // Engineering
                    "#fadb14", // Nursing
                    "#2f54eb", // Teacher Education
                ],
                borderColor: [
                    "#40a9ff",
                    "#36cfc9",
                    "#73d13d",
                    "#ff4d4f",
                    "#ffa940",
                    "#9254de",
                    "#ffec3d",
                    "#597ef7",
                ],
                borderWidth: 1,
            },
        ],
    };

    const chartOptions = {
        indexAxis: "y",
        scales: {
            x: { title: { display: true, text: "Recommendation Count" } },
            y: { title: { display: true, text: "Course" } },
        },
        plugins: {
            legend: {
                display: true,
                position: "bottom",
                labels: {
                    generateLabels: (chart) => {
                        return chart.data.labels.map((label, index) => ({
                            text: label,
                            fillStyle:
                                chart.data.datasets[0].backgroundColor[index],
                            strokeStyle:
                                chart.data.datasets[0].borderColor[index],
                        }));
                    },
                },
            },
        },
    };

    // Table columns
    const recentColumns = [
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Date", dataIndex: "date", key: "date" },
        { title: "Score", dataIndex: "score", key: "score" },
    ];

    const todayExamineesColumns = [
        { title: "Examinee Name", dataIndex: "name", key: "name" },
        { title: "Time", dataIndex: "time", key: "time" },
    ];

    const scheduleColumns = [
        { title: "Time Slot", dataIndex: "timeSlot", key: "timeSlot" },
        {
            title: "Number of Examinees",
            dataIndex: "examineeCount",
            key: "examineeCount",
        },
        { title: "Proctor", dataIndex: "proctor", key: "proctor" },
    ];

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sider trigger={null} collapsible collapsed={collapsed}>
                <Sidebar collapsed={collapsed} />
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
                        {dashboardData.currentDate}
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
                    <h3>Admin Dashboard</h3>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={12} md={8} lg={8}>
                            <Card title="Total Examinees" variant="outlined">
                                <Text strong>
                                    {dashboardData.totalExaminees}
                                </Text>
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={8}>
                            <Card title="Unfinished Exams" variant="outlined">
                                <Text strong>
                                    {dashboardData.unfinishedExams}
                                </Text>
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={8}>
                            <Card title="Exams Taken Today" variant="outlined">
                                <Text strong>
                                    {dashboardData.examsTakenToday}
                                </Text>
                            </Card>
                        </Col>
                    </Row>
                    <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
                        <Col xs={24} lg={12}>
                            <Card title="Recent Examinees" variant="outlined">
                                <Table
                                    columns={recentColumns}
                                    dataSource={recentExaminees}
                                    pagination={false}
                                    size="small"
                                />
                            </Card>
                        </Col>
                        <Col xs={24} lg={12}>
                            <Card
                                title="Exam Schedule Today"
                                variant="outlined"
                            >
                                <Table
                                    columns={scheduleColumns}
                                    dataSource={examSchedule}
                                    pagination={false}
                                    size="small"
                                />
                            </Card>
                        </Col>
                    </Row>
                    <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
                        <Col xs={24}>
                            <Card title="Today's Examinees" variant="outlined">
                                <Table
                                    columns={todayExamineesColumns}
                                    dataSource={todayExaminees}
                                    pagination={false}
                                    size="small"
                                    scroll={{ y: 240 }}
                                />
                            </Card>
                        </Col>
                    </Row>
                    <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
                        <Col span={24}>
                            <Card
                                title="Most Recommended Courses"
                                variant="outlined"
                            >
                                <Bar data={chartData} options={chartOptions} />
                            </Card>
                        </Col>
                    </Row>
                </Content>
            </Layout>
        </Layout>
    );
};

export default Dashboard;
