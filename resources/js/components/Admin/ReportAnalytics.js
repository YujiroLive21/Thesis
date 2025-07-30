import React, { useState, useEffect } from 'react';
import { Layout, Card, Table, Button, Space, theme, DatePicker, Typography } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';
import { saveAs } from 'file-saver';
import moment from 'moment';
import Sidebar from '../Sidebar';
import '../../../sass/Admin/reportAnalytics.scss';

ChartJS.register(ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const { RangePicker } = DatePicker;

const ReportAnalytics = () => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  useEffect(() => {
    console.log('ReportAnalytics component mounted');
    console.log('Chart data:', { pieData, barData, lineData });
    console.log('Table data:', { topExamineeData, examineeData });
  }, []);

  // Mock data
  const pieData = {
    labels: [
      'Accountancy',
      'Arts and Sciences',
      'Business Administration',
      'Criminal Justice Education',
      'Computer Studies',
      'Engineering and Technology',
      'Nursing',
      'Teacher Education',
    ],
    datasets: [
      {
        data: [20, 15, 15, 10, 10, 15, 15, 15],
        backgroundColor: [
          '#1890ff',
          '#13c2c2',
          '#fadb14',
          '#f5222d',
          '#722ed1',
          '#eb2f96',
          '#52c41a',
          '#fa8c16',
        ],
        hoverBackgroundColor: [
          '#40a9ff',
          '#36cfc9',
          '#ffec3d',
          '#ff4d4f',
          '#9254de',
          '#f759ab',
          '#73d13d',
          '#ffa940',
        ],
      },
    ],
  };

  const barData = {
    labels: ['English', 'Science', 'Math'],
    datasets: [
      {
        label: 'Average Score',
        data: [80, 75, 70],
        backgroundColor: '#1890ff',
      },
    ],
  };

  const lineData = {
    labels: ['English', 'Science', 'Math'],
    datasets: [
      {
        label: 'Average Time Taken (min)',
        data: [40, 50, 55],
        borderColor: '#1890ff',
        fill: false,
        tension: 0.1,
      },
      {
        label: 'Recommended Time (min)',
        data: [45, 45, 50],
        borderColor: '#13c2c2',
        fill: false,
        tension: 0.1,
      },
    ],
  };

  const topExamineeData = [
    { key: '1', name: 'John Doe', score: 95, rating: 'High' },
    { key: '2', name: 'Jane Smith', score: 90, rating: 'High' },
    { key: '3', name: 'Alice Johnson', score: 85, rating: 'Medium' },
  ];

  const examineeData = [
    {
      key: '1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      examDate: '2025-07-15',
      totalScore: 95,
      timeTaken: '45 min',
      mostRecommendedCourse: 'Accountancy',
    },
    {
      key: '2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      examDate: '2025-07-15',
      totalScore: 90,
      timeTaken: '50 min',
      mostRecommendedCourse: 'Nursing',
    },
    {
      key: '3',
      name: 'Alice Johnson',
      email: 'alice.johnson@example.com',
      examDate: '2025-07-15',
      totalScore: 85,
      timeTaken: '55 min',
      mostRecommendedCourse: 'Teacher Education',
    },
  ];

  const totalApplicants = 150;

  const topExamineeColumns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Score', dataIndex: 'score', key: 'score' },
    { title: 'Rating', dataIndex: 'rating', key: 'rating' },
  ];

  const examineeColumns = [
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/admin/reports/details/${record.key}`)}
        />
      ),
    },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Exam Date', dataIndex: 'examDate', key: 'examDate' },
    { title: 'Total Score', dataIndex: 'totalScore', key: 'totalScore' },
    { title: 'Time Taken', dataIndex: 'timeTaken', key: 'timeTaken' },
    { title: 'Most Recommended Course', dataIndex: 'mostRecommendedCourse', key: 'mostRecommendedCourse' },
  ];

  const handleExport = () => {
    console.log('Exporting CSV');
    const csvContent = [
      'Top Examinees',
      'Name,Score,Rating',
      ...topExamineeData.map(item => `${item.name},${item.score},${item.rating}`),
      '',
      'Examinee Data',
      'Name,Email,Exam Date,Total Score,Time Taken,Most Recommended Course',
      ...examineeData.map(item => `${item.name},${item.email},${item.examDate},${item.totalScore},${item.timeTaken},${item.mostRecommendedCourse}`),
      '',
      `Total Applicants,${totalApplicants}`,
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'report_analytics.csv');
  };

  const handleDateRangeChange = (dates) => {
    console.log('Selected date range:', dates);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <Sidebar />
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
            overflow: 'auto',
          }}
        >
          <div className="report-analytics-container">
            <div className="header-container">
              <h1>Report & Analytics</h1>
              <Text className="date-time">
                {moment().format('MMMM D, YYYY, h:mm A [PST]')}
              </Text>
            </div>
            <Space direction="horizontal" size="middle" style={{ marginBottom: 16 }}>
              <RangePicker onChange={handleDateRangeChange} />
              <Button className="export-button" onClick={handleExport}>
                Export as CSV
              </Button>
            </Space>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Card title="Recommended Courses Distribution" className="chart-card pie-chart-card">
                <div className="chart-container">
                  <div className="chart">
                    <Pie
                      data={pieData}
                      options={{
                        plugins: {
                          legend: { display: false },
                          title: { display: true, text: 'Percentage of Recommended Courses' },
                        },
                      }}
                    />
                  </div>
                  <div className="data-list">
                    {pieData.labels.map((label, index) => (
                      <div key={index} className="data-item">
                        <span
                          className="color-indicator"
                          style={{ backgroundColor: pieData.datasets[0].backgroundColor[index] }}
                        ></span>
                        <Text className="data-text">{label}: {pieData.datasets[0].data[index]}%</Text>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
              <Card title="Average Scores per Subject" className="chart-card">
                <div className="chart-container">
                  <div className="chart">
                    <Bar
                      data={barData}
                      options={{
                        plugins: {
                          legend: { display: false },
                          title: { display: true, text: 'Average Scores per Subject' },
                        },
                        scales: {
                          y: { beginAtZero: true, title: { display: true, text: 'Score' } },
                        },
                      }}
                    />
                  </div>
                  <div className="data-list">
                    {barData.labels.map((label, index) => (
                      <div key={index} className="data-item">
                        <span
                          className="color-indicator"
                          style={{ backgroundColor: barData.datasets[0].backgroundColor }}
                        ></span>
                        <Text className="data-text">{label}: {barData.datasets[0].data[index]}</Text>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
              <Card title="Average Time vs Recommended Time per Subject" className="chart-card">
                <div className="chart-container">
                  <div className="chart">
                    <Line
                      data={lineData}
                      options={{
                        plugins: {
                          legend: { display: false },
                          title: { display: true, text: 'Average Time vs Recommended Time' },
                        },
                        scales: {
                          y: { beginAtZero: true, title: { display: true, text: 'Time (minutes)' } },
                        },
                      }}
                    />
                  </div>
                  <div className="data-list">
                    {lineData.labels.map((label, index) => (
                      <div key={index} className="data-item">
                        <span
                          className="color-indicator"
                          style={{ backgroundColor: lineData.datasets[0].borderColor }}
                        ></span>
                        <Text className="data-text">{label} (Average): {lineData.datasets[0].data[index]} min</Text>
                        <span
                          className="color-indicator"
                          style={{ backgroundColor: lineData.datasets[1].borderColor }}
                        ></span>
                        <Text className="data-text">{label} (Recommended): {lineData.datasets[1].data[index]} min</Text>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
              <Card title="Total Applicants" className="stat-card">
                <h2>{totalApplicants}</h2>
              </Card>
              <Card title="Top Examinees" className="table-card top-examinees">
                <Table columns={topExamineeColumns} dataSource={topExamineeData} pagination={false} />
              </Card>
              <Card title="Examinee Data" className="table-card">
                <Table columns={examineeColumns} dataSource={examineeData} pagination={false} />
              </Card>
            </Space>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default ReportAnalytics;