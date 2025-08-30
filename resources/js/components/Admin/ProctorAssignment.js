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
    Input,
    Select,
    DatePicker,
    Form,
} from "antd";
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faEye,
    faEdit,
    faTrash,
    faUndo,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../Sidebar";
import moment from "moment";
import "../../../sass/Admin/proctorAssignment.scss";

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
const { Option } = Select;

// Predefined proctors with Gmail addresses
const proctors = [
    { name: "John Smith", email: "john.smith@gmail.com" },
    { name: "Emma Johnson", email: "emma.johnson@gmail.com" },
    { name: "Michael Chen", email: "michael.chen@gmail.com" },
];

// Static examinee mapping by date and time slot (always 30 examinees)
const examineeMapping = {
    "2025-07-18": {
        "9:00 AM - 12:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 1}`
        ),
        "1:00 PM - 3:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 31}`
        ),
    },
    "2025-07-19": {
        "9:00 AM - 12:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 61}`
        ),
        "1:00 PM - 3:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 91}`
        ),
    },
    "2025-07-20": {
        "9:00 AM - 12:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 121}`
        ),
        "1:00 PM - 3:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 151}`
        ),
    },
    "2025-07-21": {
        "9:00 AM - 12:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 181}`
        ),
        "1:00 PM - 3:00 PM": Array.from(
            { length: 30 },
            (_, i) => `Examinee ${i + 211}`
        ),
    },
};

// Fake data with auto-generated examinee lists
const initialAssignments = [
    {
        key: "1",
        name: "John Smith",
        email: "john.smith@gmail.com",
        assignedDate: "2025-07-18",
        timeSlot: "9:00 AM - 12:00 PM",
        examineeList: examineeMapping["2025-07-18"]["9:00 AM - 12:00 PM"],
    },
    {
        key: "2",
        name: "Emma Johnson",
        email: "emma.johnson@gmail.com",
        assignedDate: "2025-07-19",
        timeSlot: "1:00 PM - 3:00 PM",
        examineeList: examineeMapping["2025-07-19"]["1:00 PM - 3:00 PM"],
    },
    {
        key: "3",
        name: "Michael Chen",
        email: "michael.chen@gmail.com",
        assignedDate: "2025-07-20",
        timeSlot: "9:00 AM - 12:00 PM",
        examineeList: examineeMapping["2025-07-20"]["9:00 AM - 12:00 PM"],
    },
    {
        key: "4",
        name: "John Smith",
        email: "john.smith@gmail.com",
        assignedDate: "2025-07-21",
        timeSlot: "1:00 PM - 3:00 PM",
        examineeList: examineeMapping["2025-07-21"]["1:00 PM - 3:00 PM"],
    },
];

const ProctorAssignment = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [assignments, setAssignments] = useState(initialAssignments);
    const [archivedAssignments, setArchivedAssignments] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [sortOption, setSortOption] = useState("");
    const [timeSlotFilter, setTimeSlotFilter] = useState("");
    const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] =
        useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isViewModalVisible, setIsViewModalVisible] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [form] = Form.useForm();
    const [assignForm] = Form.useForm();
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Handle search
    const handleSearch = (value) => {
        setSearchText(value);
    };

    // Handle sort
    const handleSort = (value) => {
        setSortOption(value);
    };

    // Handle time slot filter
    const handleTimeSlotFilter = (value) => {
        setTimeSlotFilter(value);
    };

    // Filter and sort assignments
    const filteredAssignments = assignments
        .filter(
            (a) =>
                (a.name.toLowerCase().includes(searchText.toLowerCase()) ||
                    a.email.toLowerCase().includes(searchText.toLowerCase())) &&
                (timeSlotFilter ? a.timeSlot === timeSlotFilter : true)
        )
        .sort((a, b) => {
            if (sortOption === "name") {
                return a.name.localeCompare(b.name);
            }
            return 0;
        });

    // Handle archive
    const handleArchive = (assignment) => {
        setAssignments(assignments.filter((a) => a.key !== assignment.key));
        setArchivedAssignments([...archivedAssignments, { ...assignment }]);
    };

    // Handle restore
    const handleRestore = (assignment) => {
        setArchivedAssignments(
            archivedAssignments.filter((a) => a.key !== assignment.key)
        );
        setAssignments([...assignments, { ...assignment }]);
    };

    // Handle view
    const handleView = (assignment) => {
        setSelectedAssignment(assignment);
        setIsViewModalVisible(true);
    };

    // Handle edit
    const handleEdit = (assignment) => {
        setSelectedAssignment(assignment);
        form.setFieldsValue({
            name: assignment.name,
            email: assignment.email,
            assignedDate: moment(assignment.assignedDate),
            timeSlot: assignment.timeSlot,
        });
        setIsEditModalVisible(true);
    };

    // Handle edit form submission
    const handleEditSubmit = (values) => {
        const selectedProctor = proctors.find((p) => p.name === values.name);
        const updatedAssignments = assignments.map((a) =>
            a.key === selectedAssignment.key
                ? {
                      ...a,
                      name: selectedProctor.name,
                      email: selectedProctor.email,
                      assignedDate: values.assignedDate.format("YYYY-MM-DD"),
                      timeSlot: values.timeSlot,
                      examineeList:
                          examineeMapping[
                              values.assignedDate.format("YYYY-MM-DD")
                          ]?.[values.timeSlot] || [],
                  }
                : a
        );
        setAssignments(updatedAssignments);
        setIsEditModalVisible(false);
        form.resetFields();
    };

    // Handle assign proctor
    const handleAssignProctor = () => {
        assignForm.resetFields();
        setIsEditModalVisible(true);
        setSelectedAssignment(null);
    };

    // Handle assign form submission
    const handleAssignSubmit = (values) => {
        const selectedProctor = proctors.find((p) => p.name === values.name);
        const newAssignment = {
            key: (assignments.length + 1).toString(),
            name: selectedProctor.name,
            email: selectedProctor.email,
            assignedDate: values.assignedDate.format("YYYY-MM-DD"),
            timeSlot: values.timeSlot,
            examineeList:
                examineeMapping[values.assignedDate.format("YYYY-MM-DD")]?.[
                    values.timeSlot
                ] || [],
        };
        setAssignments([...assignments, newAssignment]);
        setIsEditModalVisible(false);
        assignForm.resetFields();
    };

    // Table columns
    const columns = [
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
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => handleEdit(record)}
                    />
                    <Button
                        type="link"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => handleArchive(record)}
                    />
                </Space>
            ),
            width: 120,
        },
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Gmail", dataIndex: "email", key: "email" },
        {
            title: "Assigned Date",
            dataIndex: "assignedDate",
            key: "assignedDate",
        },
        { title: "Time Slot", dataIndex: "timeSlot", key: "timeSlot" },
    ];

    // Archive table columns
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
        { title: "Gmail", dataIndex: "email", key: "email" },
        {
            title: "Assigned Date",
            dataIndex: "assignedDate",
            key: "assignedDate",
        },
        { title: "Time Slot", dataIndex: "timeSlot", key: "timeSlot" },
    ];

    // Component for examinee count display in modal
    const ExamineeCountDisplay = ({ formInstance }) => {
        const assignedDate = Form.useWatch("assignedDate", formInstance);
        const timeSlot = Form.useWatch("timeSlot", formInstance);
        if (assignedDate && timeSlot) {
            const formattedDate = assignedDate.format("YYYY-MM-DD");
            const count =
                examineeMapping[formattedDate]?.[timeSlot]?.length || 0;
            return (
                <div className="examinee-count">
                    Number of Examinees: {count}
                </div>
            );
        }
        return null;
    };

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
                    <h3>Proctor Assignment</h3>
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
                                <Select
                                    placeholder="Filter by Time Slot"
                                    style={{ width: 200 }}
                                    onChange={handleTimeSlotFilter}
                                    allowClear
                                >
                                    <Option value="9:00 AM - 12:00 PM">
                                        9:00 AM - 12:00 PM
                                    </Option>
                                    <Option value="1:00 PM - 3:00 PM">
                                        1:00 PM - 3:00 PM
                                    </Option>
                                </Select>
                            </Space>
                            <Space>
                                <Button
                                    type="primary"
                                    onClick={handleAssignProctor}
                                    className="assign-button"
                                >
                                    Assign Proctor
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
                            dataSource={filteredAssignments}
                            pagination={{ pageSize: 10 }}
                            size="small"
                        />
                        <Modal
                            title="Archived Proctor Assignments"
                            open={isArchiveViewModalVisible}
                            onCancel={() => setIsArchiveViewModalVisible(false)}
                            footer={[
                                <Button
                                    key="close"
                                    onClick={() =>
                                        setIsArchiveViewModalVisible(false)
                                    }
                                    className="modal-cancel-button"
                                >
                                    Close
                                </Button>,
                            ]}
                            width={800}
                        >
                            <Table
                                columns={archiveColumns}
                                dataSource={archivedAssignments}
                                pagination={{ pageSize: 10 }}
                                size="small"
                            />
                        </Modal>
                        <Modal
                            title="View Examinee List"
                            open={isViewModalVisible}
                            onCancel={() => setIsViewModalVisible(false)}
                            footer={[
                                <Button
                                    key="close"
                                    onClick={() => setIsViewModalVisible(false)}
                                    className="modal-cancel-button"
                                >
                                    Close
                                </Button>,
                            ]}
                            width={600}
                        >
                            {selectedAssignment && (
                                <div className="view-modal">
                                    <Title level={5} className="box-header">
                                        Examinees for{" "}
                                        {selectedAssignment.assignedDate},{" "}
                                        {selectedAssignment.timeSlot}
                                    </Title>
                                    <ul>
                                        {selectedAssignment.examineeList
                                            .length > 0 ? (
                                            selectedAssignment.examineeList.map(
                                                (examinee, index) => (
                                                    <li key={index}>
                                                        {examinee}
                                                    </li>
                                                )
                                            )
                                        ) : (
                                            <Text>No examinees assigned.</Text>
                                        )}
                                    </ul>
                                </div>
                            )}
                        </Modal>
                        <Modal
                            title={
                                selectedAssignment
                                    ? "Edit Proctor Assignment"
                                    : "Assign New Proctor"
                            }
                            open={isEditModalVisible}
                            onOk={() =>
                                selectedAssignment
                                    ? form.submit()
                                    : assignForm.submit()
                            }
                            onCancel={() => {
                                setIsEditModalVisible(false);
                                form.resetFields();
                                assignForm.resetFields();
                            }}
                            okText="Assign"
                            cancelText="Cancel"
                            okButtonProps={{ className: "modal-assign-button" }}
                            cancelButtonProps={{
                                className: "modal-cancel-button",
                            }}
                            width={600}
                        >
                            <Form
                                form={selectedAssignment ? form : assignForm}
                                layout="vertical"
                                onFinish={
                                    selectedAssignment
                                        ? handleEditSubmit
                                        : handleAssignSubmit
                                }
                            >
                                <Form.Item
                                    name="name"
                                    label="Proctor Name"
                                    rules={[
                                        {
                                            required: true,
                                            message: "Please select a proctor",
                                        },
                                    ]}
                                >
                                    <Select
                                        onChange={(value) => {
                                            const proctor = proctors.find(
                                                (p) => p.name === value
                                            );
                                            if (selectedAssignment) {
                                                form.setFieldsValue({
                                                    name: proctor.name,
                                                    email: proctor.email,
                                                });
                                            } else {
                                                assignForm.setFieldsValue({
                                                    name: proctor.name,
                                                    email: proctor.email,
                                                });
                                            }
                                        }}
                                    >
                                        {proctors.map((proctor) => (
                                            <Option
                                                key={proctor.name}
                                                value={proctor.name}
                                            >
                                                {proctor.name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                                <Form.Item
                                    name="email"
                                    label="Gmail"
                                    rules={[
                                        {
                                            required: true,
                                            message:
                                                "Please select a proctor to display email",
                                        },
                                    ]}
                                >
                                    <Input
                                        disabled
                                        className="disabled-input"
                                        placeholder="Select a proctor to display email"
                                    />
                                </Form.Item>
                                <Form.Item
                                    name="assignedDate"
                                    label="Assigned Date"
                                    rules={[
                                        {
                                            required: true,
                                            message:
                                                "Please select Assigned Date",
                                        },
                                    ]}
                                >
                                    <DatePicker style={{ width: "100%" }} />
                                </Form.Item>
                                <Form.Item
                                    name="timeSlot"
                                    label="Time Slot"
                                    rules={[
                                        {
                                            required: true,
                                            message: "Please select Time Slot",
                                        },
                                    ]}
                                >
                                    <Select>
                                        <Option value="9:00 AM - 12:00 PM">
                                            9:00 AM - 12:00 PM
                                        </Option>
                                        <Option value="1:00 PM - 3:00 PM">
                                            1:00 PM - 3:00 PM
                                        </Option>
                                    </Select>
                                </Form.Item>
                                <ExamineeCountDisplay
                                    formInstance={
                                        selectedAssignment ? form : assignForm
                                    }
                                />
                            </Form>
                        </Modal>
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
};

export default ProctorAssignment;
