import React, { useState } from 'react';
import { Button, Layout, theme, Card, Col, Row, Table, Typography } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import Sidebar from '../Sidebar';
import '../../../sass/Admin/dashboard.scss';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

// Fake data
const dashboardData = {
  totalExaminees: 150,
  unfinishedExams: 12,
  avgTimeToFinish: '45 min',
  examsTakenToday: 20,
  currentDate: 'July 19, 2025',
};

const recentExaminees = [
  { key: '1', name: 'John Doe', date: '2025-07-19', score: 85 },
  { key: '2', name: 'Jane Smith', date: '2025-07-19', score: 92 },
  { key: '3', name: 'Mark Johnson', date: '2025-07-18', score: 78 },
];

const examSchedule = [
  { key: '1', timeSlot: '9:00 AM - 10:00 AM', examinees: 'John Doe, Jane Smith', proctor: 'Dr. Lee' },
  { key: '2', timeSlot: '11:00 AM - 12:00 PM', examinees: 'Mark Johnson', proctor: 'Prof. Cruz' },
];

const courseData = [
  { course: 'Accountancy', count: 30 },
  { course: 'Business Administration', count: 25 },
  { course: 'Arts and Sciences', count: 20 },
  { course: 'Criminal Justice Education', count: 15 },
  { course: 'Computer Studies', count: 22 },
  { course: 'Engineering and Technology', count: 18 },
  { course: 'Nursing', count: 28 },
  { course: 'Teacher Education', count: 12 },
];

const Dashboard = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Chart.js configuration
  const chartData = {
    labels: courseData.map(item => item.course),
    datasets: [
      {
        label: 'Recommendation Count',
        data: courseData.map(item => item.count),
        backgroundColor: '#1890ff',
        borderColor: '#40a9ff',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    indexAxis: 'y',
    scales: {
      x: { title: { display: true, text: 'Recommendation Count' } },
      y: { title: { display: true, text: 'Course' } },
    },
    plugins: {
      legend: { display: false },
    },
  };

  // Table columns
  const recentColumns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Score', dataIndex: 'score', key: 'score' },
  ];

  const scheduleColumns = [
    { title: 'Time Slot', dataIndex: 'timeSlot', key: 'timeSlot' },
    { title: 'Examinees', dataIndex: 'examinees', key: 'examinees' },
    { title: 'Proctor', dataIndex: 'proctor', key: 'proctor' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <Sidebar collapsed={collapsed} />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <h3>Admin Dashboard</h3>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card title="Total Examinees" variant="outlined">
                <Text strong>{dashboardData.totalExaminees}</Text>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card title="Unfinished Exams" variant="outlined">
                <Text strong>{dashboardData.unfinishedExams}</Text>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card title="Avg Time to Finish" variant="outlined">
                <Text strong>{dashboardData.avgTimeToFinish}</Text>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card title="Exams Taken Today" variant="outlined">
                <Text strong>{dashboardData.examsTakenToday}</Text>
              </Card>
            </Col>
          </Row>
          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col span={24}>
              <Card title={`Today's Date: ${dashboardData.currentDate}`} variant="outlined" />
            </Col>
          </Row>
          <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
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
              <Card title="Exam Schedule Today" variant="outlined">
                <Table
                  columns={scheduleColumns}
                  dataSource={examSchedule}
                  pagination={false}
                  size="small"
                />
              </Card>
            </Col>
          </Row>
          <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
            <Col span={24}>
              <Card title="Most Recommended Courses" variant="outlined">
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