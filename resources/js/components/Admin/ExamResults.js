import { useState } from "react";
import {
    Button,
    Layout,
    theme,
    Card,
    Table,
    Typography,
    Modal,
    Space,
    Checkbox,
    Input,
    Row,
    Col,
    Progress,
    Select,
} from "antd";
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faEye,
    faTrash,
    faUndo,
    faUser,
    faEnvelope,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../Sidebar";
import "../../../sass/Admin/examResults.scss";

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
const { Option } = Select;

// Fake data (removed totalScore and oslat)
const initialResults = [
    {
        key: "1",
        name: "John Doe",
        email: "john@example.com",
        examDate: "2025-07-19",
        recommendedCourse: "Computer Science",
        selected: false,
        standardScores: [
            { subject: "Math", ss: 90, pr: 92, sn: 8, remarks: "Excellent" },
            { subject: "Science", ss: 85, pr: 88, sn: 7, remarks: "Good" },
            { subject: "English", ss: 80, pr: 85, sn: 7, remarks: "Good" },
        ],
        recommendations: [
            { course: "Computer Science", compatibility: 95 },
            { course: "Data Science", compatibility: 90 },
            { course: "Engineering", compatibility: 85 },
        ],
        chosenCourses: [
            { course: "Computer Science", compatibility: 92 },
            { course: "Information Technology", compatibility: 88 },
            { course: "Mathematics", compatibility: 85 },
        ],
    },
    {
        key: "2",
        name: "Jane Smith",
        email: "jane@example.com",
        examDate: "2025-07-18",
        recommendedCourse: "Data Science",
        selected: false,
        standardScores: [
            { subject: "Math", ss: 95, pr: 96, sn: 9, remarks: "Outstanding" },
            { subject: "Science", ss: 90, pr: 92, sn: 8, remarks: "Excellent" },
            { subject: "English", ss: 88, pr: 90, sn: 8, remarks: "Excellent" },
        ],
        recommendations: [
            { course: "Data Science", compatibility: 97 },
            { course: "Computer Science", compatibility: 92 },
            { course: "Mathematics", compatibility: 88 },
        ],
        chosenCourses: [
            { course: "Data Science", compatibility: 95 },
            { course: "Statistics", compatibility: 90 },
            { course: "Computer Engineering", compatibility: 87 },
        ],
    },
    {
        key: "3",
        name: "Mark Johnson",
        email: "mark@example.com",
        examDate: "2025-07-17",
        recommendedCourse: "Engineering",
        selected: false,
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
            { course: "Engineering", compatibility: 90 },
            { course: "Computer Science", compatibility: 85 },
            { course: "Physics", compatibility: 80 },
        ],
        chosenCourses: [
            { course: "Mechanical Engineering", compatibility: 88 },
            { course: "Civil Engineering", compatibility: 85 },
            { course: "Physics", compatibility: 82 },
        ],
    },
];

const ExamResults = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [results, setResults] = useState(initialResults);
    const [archivedResults, setArchivedResults] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [sortOption, setSortOption] = useState("");
    const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
    const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] =
        useState(false);
    const [isViewModalVisible, setIsViewModalVisible] = useState(false);
    const [selectedResult, setSelectedResult] = useState(null);
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Handle search
    const handleSearch = (value) => {
        setSearchText(value);
    };

    // Handle sort (removed score sorting option)
    const handleSort = (value) => {
        setSortOption(value);
    };

    // Filter and sort results
    const filteredResults = results
        .filter(
            (result) =>
                result.name.toLowerCase().includes(searchText.toLowerCase()) ||
                result.email.toLowerCase().includes(searchText.toLowerCase())
        )
        .sort((a, b) => {
            if (sortOption === "name") {
                return a.name.localeCompare(b.name);
            }
            return 0;
        });

    // Handle checkbox
    const handleCheckboxChange = (key, checked) => {
        const updatedResults = results.map((r) =>
            r.key === key ? { ...r, selected: checked } : r
        );
        setResults(updatedResults);
    };

    const handleCheckAll = (checked) => {
        const updatedResults = results.map((r) => ({
            ...r,
            selected: checked,
        }));
        setResults(updatedResults);
    };

    // Handle archive
    const handleArchive = (result) => {
        setResults(results.filter((r) => r.key !== result.key));
        setArchivedResults([
            ...archivedResults,
            { ...result, selected: false },
        ]);
    };

    const handleArchiveAll = () => {
        const selectedResults = results.filter((r) => r.selected);
        setResults(results.filter((r) => !r.selected));
        setArchivedResults([
            ...archivedResults,
            ...selectedResults.map((r) => ({ ...r, selected: false })),
        ]);
        setIsArchiveModalVisible(false);
    };

    // Handle restore
    const handleRestore = (result) => {
        setArchivedResults(archivedResults.filter((r) => r.key !== result.key));
        setResults([...results, { ...result, selected: false }]);
    };

    // Handle view
    const handleView = (result) => {
        setSelectedResult(result);
        setIsViewModalVisible(true);
    };

    // Check if any results are selected
    const hasSelected = results.some((r) => r.selected);

    // Table columns (removed totalScore)
    const columns = [
        {
            title: (
                <Checkbox onChange={(e) => handleCheckAll(e.target.checked)} />
            ),
            key: "select",
            render: (_, record) => (
                <Checkbox
                    checked={record.selected}
                    onChange={(e) =>
                        handleCheckboxChange(record.key, e.target.checked)
                    }
                />
            ),
            width: 50,
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button
                        type="link"
                        icon={<FontAwesomeIcon icon={faEye} />}
                        onClick={() => handleView(record)}
                    />
                    <Button
                        type="link"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => handleArchive(record)}
                    />
                </Space>
            ),
            width: 100,
        },
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Email", dataIndex: "email", key: "email" },
        { title: "Exam Date", dataIndex: "examDate", key: "examDate" },
        {
            title: "Most Recommended Course",
            dataIndex: "recommendedCourse",
            key: "recommendedCourse",
        },
    ];

    // Archive table columns (removed totalScore)
    const archiveColumns = [
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Button
                    type="link"
                    icon={<FontAwesomeIcon icon={faUndo} />}
                    onClick={() => handleRestore(record)}
                />
            ),
            width: 100,
        },
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Email", dataIndex: "email", key: "email" },
        { title: "Exam Date", dataIndex: "examDate", key: "examDate" },
        {
            title: "Most Recommended Course",
            dataIndex: "recommendedCourse",
            key: "recommendedCourse",
        },
    ];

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
                <Header style={{ padding: 0, background: colorBgContainer }}>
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
                    <h3>Exam Results</h3>
                    <Card variant="outlined">
                        <Space
                            style={{
                                marginBottom: 16,
                                width: "100%",
                                justifyContent: "space-between",
                            }}
                        >
                            <Space>
                                <Input
                                    prefix={<SearchOutlined />}
                                    placeholder="Search by name or email"
                                    value={searchText}
                                    onChange={(e) =>
                                        handleSearch(e.target.value)
                                    }
                                    style={{ width: 200 }}
                                />
                                <Select
                                    placeholder="Sort by"
                                    style={{ width: 200 }}
                                    onChange={handleSort}
                                    allowClear
                                >
                                    <Option value="name">A-Z (Name)</Option>
                                </Select>
                                {hasSelected && (
                                    <Button
                                        type="link"
                                        icon={
                                            <FontAwesomeIcon icon={faTrash} />
                                        }
                                        onClick={() =>
                                            setIsArchiveModalVisible(true)
                                        }
                                        className="archive-all-button"
                                    />
                                )}
                            </Space>
                            <Button
                                type="primary"
                                onClick={() =>
                                    setIsArchiveViewModalVisible(true)
                                }
                                className="archive-button"
                            >
                                Archive View
                            </Button>
                        </Space>
                        <Table
                            columns={columns}
                            dataSource={filteredResults}
                            pagination={{ pageSize: 10 }}
                            size="small"
                        />
                        <Modal
                            title="Confirm Archive"
                            open={isArchiveModalVisible}
                            onOk={handleArchiveAll}
                            onCancel={() => setIsArchiveModalVisible(false)}
                            okText="Yes"
                            cancelText="No"
                        >
                            <p>
                                Are you sure you want to archive all selected
                                results?
                            </p>
                        </Modal>
                        <Modal
                            title="Archived Exam Results"
                            open={isArchiveViewModalVisible}
                            onCancel={() => setIsArchiveViewModalVisible(false)}
                            footer={[
                                <Button
                                    key="close"
                                    onClick={() =>
                                        setIsArchiveViewModalVisible(false)
                                    }
                                >
                                    Close
                                </Button>,
                            ]}
                            width={800}
                        >
                            <Table
                                columns={archiveColumns}
                                dataSource={archivedResults}
                                pagination={{ pageSize: 10 }}
                                size="small"
                            />
                        </Modal>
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
                                                            {
                                                                selectedResult.name
                                                            }
                                                        </Text>
                                                    </Space>
                                                    <Space>
                                                        <FontAwesomeIcon
                                                            icon={faEnvelope}
                                                        />
                                                        <Text>
                                                            {
                                                                selectedResult.email
                                                            }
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
                                            <Text>
                                                {selectedResult.examDate}
                                            </Text>
                                        </Col>
                                    </Row>
                                    <div className="score-box">
                                        <Title level={5} className="box-header">
                                            Score Standardization
                                        </Title>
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
                                                ) / 3
                                            ).toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="recommendation-box">
                                        <Title level={5} className="box-header">
                                            Course Recommendation
                                        </Title>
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
                                        <Title level={5} className="box-header">
                                            Top 3 Chosen Courses
                                        </Title>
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
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
};

export default ExamResults;
