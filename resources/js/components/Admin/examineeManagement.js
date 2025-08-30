import { useState } from "react";
import {
    Button,
    Layout,
    theme,
    Card,
    Table,
    Typography,
    Input,
    DatePicker,
    Select,
    Space,
    Checkbox,
    Modal,
    Form,
} from "antd";
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faUndo, faEdit } from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../Sidebar";
import moment from "moment";
import "../../../sass/Admin/examineeManagement.scss";

const { Header, Sider, Content } = Layout;
const { Title } = Typography;
const { Option } = Select;

// Time slots for selection
const timeSlots = [
    "9:00 AM - 11:00 AM",
    "11:00 AM - 1:00 PM",
    "1:00 PM - 3:00 PM",
    "3:00 PM - 5:00 PM",
];

// Initial examinee data
const initialExaminees = [
    {
        key: "1",
        name: "John Doe",
        email: "john@example.com",
        timeSlot: "9:00 AM - 11:00 AM",
        examDate: "2025-07-19",
        selected: false,
    },
    {
        key: "2",
        name: "Jane Smith",
        email: "jane@example.com",
        timeSlot: "11:00 AM - 1:00 PM",
        examDate: "2025-07-18",
        selected: false,
    },
    {
        key: "3",
        name: "Mark Johnson",
        email: "mark@example.com",
        timeSlot: "9:00 AM - 11:00 AM",
        examDate: "2025-07-17",
        selected: false,
    },
];

// Initial archived examinee data
const initialArchivedExaminees = [
    {
        key: "4",
        name: "Alice Brown",
        email: "alice@example.com",
        timeSlot: "1:00 PM - 3:00 PM",
        examDate: "2025-07-16",
    },
    {
        key: "5",
        name: "Bob Wilson",
        email: "bob@example.com",
        timeSlot: "3:00 PM - 5:00 PM",
        examDate: "2025-07-15",
    },
];

const ExamineeManagement = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [examinees, setExaminees] = useState(initialExaminees);
    const [archivedExaminees, setArchivedExaminees] = useState(
        initialArchivedExaminees
    );
    const [searchText, setSearchText] = useState("");
    const [dateFilter, setDateFilter] = useState(null);
    const [sortOrder, setSortOrder] = useState("none");
    const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
    const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] =
        useState(false);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [editingExaminee, setEditingExaminee] = useState(null);
    const [form] = Form.useForm();

    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Generate unique key for new examinees
    const generateUniqueKey = () =>
        Date.now().toString() + Math.random().toString(36).slice(2, 11);

    // Handle search input
    const handleSearch = (value) => {
        setSearchText(value);
        filterExaminees(value, dateFilter, sortOrder);
    };

    // Handle date filter
    const handleDateFilter = (date) => {
        setDateFilter(date);
        filterExaminees(searchText, date, sortOrder);
    };

    // Handle sort selection
    const handleSort = (value) => {
        setSortOrder(value);
        filterExaminees(searchText, date, value);
    };

    // Handle individual checkbox
    const handleCheckboxChange = (key, checked) => {
        const updatedExaminees = examinees.map((examinee) =>
            examinee.key === key ? { ...examinee, selected: checked } : examinee
        );
        setExaminees(updatedExaminees);
    };

    // Handle check all
    const handleCheckAll = (checked) => {
        const updatedExaminees = examinees.map((examinee) => ({
            ...examinee,
            selected: checked,
        }));
        setExaminees(updatedExaminees);
    };

    // Filter and sort examinees
    const filterExaminees = (search, date, sort) => {
        let filtered = [...initialExaminees];

        if (search) {
            filtered = filtered.filter(
                (examinee) =>
                    examinee.name
                        .toLowerCase()
                        .includes(search.toLowerCase()) ||
                    examinee.email.toLowerCase().includes(search.toLowerCase())
            );
        }

        if (date) {
            filtered = filtered.filter((examinee) =>
                moment(examinee.examDate).isSame(date, "day")
            );
        }

        if (sort !== "none") {
            filtered.sort((a, b) =>
                sort === "asc"
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name)
            );
        }

        filtered = filtered.map((f) => {
            const existing = examinees.find((a) => a.key === f.key);
            return { ...f, selected: existing ? existing.selected : false };
        });

        setExaminees(filtered);
    };

    // Handle archive single examinee
    const handleArchive = (examinee) => {
        setExaminees(examinees.filter((e) => e.key !== examinee.key));
        setArchivedExaminees([
            ...archivedExaminees,
            { ...examinee, selected: false },
        ]);
    };

    // Show archive confirmation modal
    const showArchiveModal = () => {
        setIsArchiveModalVisible(true);
    };

    // Handle archive all selected
    const handleArchiveAll = () => {
        const selectedExaminees = examinees.filter((e) => e.selected);
        setExaminees(examinees.filter((e) => !e.selected));
        setArchivedExaminees([
            ...archivedExaminees,
            ...selectedExaminees.map((e) => ({ ...e, selected: false })),
        ]);
        setIsArchiveModalVisible(false);
    };

    // Handle restore examinee
    const handleRestore = (examinee) => {
        setArchivedExaminees(
            archivedExaminees.filter((e) => e.key !== examinee.key)
        );
        setExaminees([...examinees, { ...examinee, selected: false }]);
    };

    // Show add examinee modal
    const showAddModal = () => {
        setIsAddModalVisible(true);
        form.resetFields();
    };

    // Show edit examinee modal
    const showEditModal = (examinee) => {
        setEditingExaminee(examinee);
        setIsEditModalVisible(true);
        form.setFieldsValue({
            ...examinee,
            examDate: moment(examinee.examDate),
        });
    };

    // Cancel add modal
    const handleAddCancel = () => {
        setIsAddModalVisible(false);
        form.resetFields();
    };

    // Cancel edit modal
    const handleEditCancel = () => {
        setIsEditModalVisible(false);
        setEditingExaminee(null);
        form.resetFields();
    };

    // Confirm add examinee
    const handleAddConfirm = (values) => {
        const newExaminee = {
            key: generateUniqueKey(),
            ...values,
            examDate: moment(values.examDate).format("YYYY-MM-DD"),
            selected: false,
        };
        setExaminees([...examinees, newExaminee]);
        setIsAddModalVisible(false);
        form.resetFields();
    };

    // Confirm edit examinee
    const handleEditConfirm = (values) => {
        const updatedExaminees = examinees.map((e) =>
            e.key === editingExaminee.key
                ? {
                      ...e,
                      ...values,
                      examDate: moment(values.examDate).format("YYYY-MM-DD"),
                  }
                : e
        );
        setExaminees(updatedExaminees);
        setIsEditModalVisible(false);
        setEditingExaminee(null);
        form.resetFields();
    };

    // Check if any examinees are selected
    const hasSelected = examinees.some((examinee) => examinee.selected);

    // Table columns for main table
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
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => showEditModal(record)}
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
        { title: "Time Slot", dataIndex: "timeSlot", key: "timeSlot" },
        { title: "Exam Date", dataIndex: "examDate", key: "examDate" },
    ];

    // Table columns for archive view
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
        { title: "Time Slot", dataIndex: "timeSlot", key: "timeSlot" },
        { title: "Exam Date", dataIndex: "examDate", key: "examDate" },
    ];

    // Form for adding or editing examinee
    const renderExamineeForm = (isEdit = false) => (
        <Form
            form={form}
            layout="vertical"
            onFinish={isEdit ? handleEditConfirm : handleAddConfirm}
        >
            <Form.Item
                name="name"
                label="Name"
                rules={[{ required: true, message: "Please enter the name" }]}
            >
                <Input placeholder="Enter name" />
            </Form.Item>
            <Form.Item
                name="email"
                label="Email"
                rules={[
                    {
                        required: true,
                        message: "Please enter the email",
                        type: "email",
                    },
                ]}
            >
                <Input placeholder="Enter email" />
            </Form.Item>
            <Form.Item
                name="timeSlot"
                label="Time Slot"
                rules={[
                    { required: true, message: "Please select a time slot" },
                ]}
            >
                <Select placeholder="Select time slot">
                    {timeSlots.map((slot) => (
                        <Option key={slot} value={slot}>
                            {slot}
                        </Option>
                    ))}
                </Select>
            </Form.Item>
            <Form.Item
                name="examDate"
                label="Exam Date"
                rules={[
                    { required: true, message: "Please select an exam date" },
                ]}
            >
                <DatePicker />
            </Form.Item>
            <Form.Item>
                <Space>
                    <Button type="primary" htmlType="submit">
                        Confirm
                    </Button>
                    <Button
                        onClick={isEdit ? handleEditCancel : handleAddCancel}
                    >
                        Back
                    </Button>
                </Space>
            </Form.Item>
        </Form>
    );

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
                    <Title level={3}>Examinee Management</Title>
                    <Card>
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
                                    placeholder="Search examinees"
                                    value={searchText}
                                    onChange={(e) =>
                                        handleSearch(e.target.value)
                                    }
                                    style={{ width: 200 }}
                                />
                                <DatePicker
                                    onChange={handleDateFilter}
                                    placeholder="Filter by Exam Date"
                                />
                                <Select
                                    defaultValue="none"
                                    style={{ width: 120 }}
                                    onChange={handleSort}
                                >
                                    <Option value="none">Sort</Option>
                                    <Option value="asc">A-Z</Option>
                                    <Option value="desc">Z-A</Option>
                                </Select>
                                {hasSelected && (
                                    <Button
                                        type="link"
                                        icon={
                                            <FontAwesomeIcon icon={faTrash} />
                                        }
                                        onClick={showArchiveModal}
                                        className="archive-all-button"
                                    />
                                )}
                            </Space>
                            <Space>
                                <Button
                                    type="primary"
                                    onClick={showAddModal}
                                    className="add-button"
                                >
                                    Add Examinee
                                </Button>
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
                        </Space>
                        <Table
                            columns={columns}
                            dataSource={examinees}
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
                                examinees?
                            </p>
                        </Modal>
                        <Modal
                            title="Archived Examinees"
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
                                dataSource={archivedExaminees}
                                pagination={{ pageSize: 10 }}
                                size="small"
                            />
                        </Modal>
                        <Modal
                            title="Add New Examinee"
                            open={isAddModalVisible}
                            onCancel={handleAddCancel}
                            footer={null}
                            width={600}
                        >
                            {renderExamineeForm(false)}
                        </Modal>
                        <Modal
                            title="Edit Examinee"
                            open={isEditModalVisible}
                            onCancel={handleEditCancel}
                            footer={null}
                            width={600}
                        >
                            {renderExamineeForm(true)}
                        </Modal>
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
};

export default ExamineeManagement;
