import { useState, useEffect } from "react";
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
    Select,
    DatePicker,
    Form,
    message,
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
import api from "../axiosInstance";
import "../../../sass/Admin/proctorAssignment.scss";

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
const { Option } = Select;

const ProctorAssignment = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [assignments, setAssignments] = useState([]);
    const [archivedAssignments, setArchivedAssignments] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [sortOption, setSortOption] = useState("");
    const [timeSlotFilter, setTimeSlotFilter] = useState("");
    const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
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

    // Fetch assignments
    useEffect(() => {
        fetchAssignments();
        fetchArchivedAssignments();
    }, [searchText, timeSlotFilter, sortOption]);

    const fetchAssignments = async () => {
        try {
            const response = await api.get("/api/admin/proctors", {
                params: {
                    search: searchText,
                    time_slot: timeSlotFilter,
                    sort: sortOption,
                },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem(
                        "access_token"
                    )}`,
                },
            });
            setAssignments(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Error fetching assignments:", error);
            const errorMessage =
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message;
            message.error(`Failed to fetch assignments: ${errorMessage}`);
            setAssignments([]);
        }
    };

    const fetchArchivedAssignments = async () => {
        try {
            const response = await api.get("/api/admin/proctors/archived", {
                params: {
                    search: searchText,
                    time_slot: timeSlotFilter,
                },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem(
                        "access_token"
                    )}`,
                },
            });
            setArchivedAssignments(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (error) {
            console.error("Error fetching archived assignments:", error);
            const errorMessage =
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message;
            message.error(
                `Failed to fetch archived assignments: ${errorMessage}`
            );
            setArchivedAssignments([]);
        }
    };

    // Custom date render for DatePicker
    const dateRender = (current) => {
        return (
            <div className="ant-picker-cell-inner date-available">
                {current.date()}
            </div>
        );
    };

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

    // Handle checkbox
    const handleCheckboxChange = (key, checked) => {
        setAssignments((prev) =>
            prev.map((a) => (a.key === key ? { ...a, selected: checked } : a))
        );
    };

    const handleCheckAll = (checked) => {
        setAssignments((prev) =>
            prev.map((a) => ({ ...a, selected: checked }))
        );
    };

    // Handle archive
    const handleArchive = async (assignment) => {
        try {
            await api.post(
                "/api/admin/proctors/archive",
                { ids: [assignment.key] },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setAssignments((prev) =>
                prev.filter((a) => a.key !== assignment.key)
            );
            setArchivedAssignments((prev) => [
                ...prev,
                { ...assignment, selected: false },
            ]);
            message.success("Proctor archived successfully");
        } catch (error) {
            const errorMessage =
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message;
            message.error(`Failed to archive proctor: ${errorMessage}`);
        }
    };

    // Handle archive all
    const handleArchiveAll = async () => {
        const selectedIds = assignments
            .filter((a) => a.selected)
            .map((a) => a.key);
        if (selectedIds.length === 0) return;

        try {
            await api.post(
                "/api/admin/proctors/archive",
                { ids: selectedIds },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setAssignments((prev) => prev.filter((a) => !a.selected));
            setArchivedAssignments((prev) => [
                ...prev,
                ...assignments
                    .filter((a) => a.selected)
                    .map((a) => ({ ...a, selected: false })),
            ]);
            message.success("Proctors archived successfully");
            setIsArchiveModalVisible(false);
        } catch (error) {
            const errorMessage =
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message;
            message.error(`Failed to archive proctors: ${errorMessage}`);
        }
    };

    // Handle restore
    const handleRestore = async (assignment) => {
        try {
            await api.post(
                "/api/admin/proctors/restore",
                { ids: [assignment.key] },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setArchivedAssignments((prev) =>
                prev.filter((a) => a.key !== assignment.key)
            );
            setAssignments((prev) => [
                ...prev,
                { ...assignment, selected: false },
            ]);
            message.success("Proctor restored successfully");
        } catch (error) {
            const errorMessage =
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message;
            message.error(`Failed to restore proctor: ${errorMessage}`);
        }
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
            maxExaminees: assignment.maxExaminees,
            status: assignment.status,
        });
        setIsEditModalVisible(true);
    };

    // Handle edit form submission
    const handleEditSubmit = async (values) => {
        try {
            const response = await api.put(
                `/api/admin/proctors/${selectedAssignment.key}`,
                {
                    name: values.name,
                    email: values.email,
                    assigned_date: values.assignedDate.format("YYYY-MM-DD"),
                    time_slot: values.timeSlot,
                    max_examinees: Number(values.maxExaminees),
                    status: values.status,
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setAssignments((prev) =>
                prev.map((a) =>
                    a.key === selectedAssignment.key
                        ? { ...a, ...response.data.proctor }
                        : a
                )
            );
            message.success("Proctor updated successfully");
            setIsEditModalVisible(false);
            form.resetFields();
            setSelectedAssignment(null);
        } catch (error) {
            const errorMessage = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join(", ")
                : error.response?.data?.message || error.message;
            message.error(`Failed to update proctor: ${errorMessage}`);
        }
    };

    // Handle assign proctor
    const handleAssignProctor = () => {
        assignForm.resetFields();
        setIsEditModalVisible(true);
        setSelectedAssignment(null);
    };

    // Handle assign form submission
    const handleAssignSubmit = async (values) => {
        try {
            const response = await api.post(
                "/api/admin/proctors",
                {
                    name: values.name,
                    email: values.email,
                    assigned_date: values.assignedDate.format("YYYY-MM-DD"),
                    time_slot: values.timeSlot,
                    max_examinees: Number(values.maxExaminees),
                    status: values.status,
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setAssignments((prev) => [...prev, response.data.proctor]);
            message.success("Proctor assigned successfully");
            setIsEditModalVisible(false);
            assignForm.resetFields();
        } catch (error) {
            const errorMessage = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join(", ")
                : error.response?.data?.message || error.message;
            message.error(`Failed to assign proctor: ${errorMessage}`);
        }
    };

    // Check if any assignments are selected
    const hasSelected =
        Array.isArray(assignments) && assignments.some((a) => a.selected);

    // Examinee count display
    const ExamineeCountDisplay = ({ formInstance }) => {
        const assignedDate = Form.useWatch("assignedDate", formInstance);
        const timeSlot = Form.useWatch("timeSlot", formInstance);
        const maxExaminees = Form.useWatch("maxExaminees", formInstance);
        if (assignedDate && timeSlot && maxExaminees) {
            const formattedDate = assignedDate.format("YYYY-MM-DD");
            const count = Array.isArray(assignments)
                ? assignments
                      .filter(
                          (a) =>
                              a.assignedDate === formattedDate &&
                              a.timeSlot === timeSlot
                      )
                      .reduce((sum, a) => sum + a.examineeCount, 0)
                : 0;
            const isFull = count >= maxExaminees;
            return (
                <div
                    className={
                        isFull
                            ? "examinee-count-full"
                            : "examinee-count-available"
                    }
                >
                    Examinees: {count}/{maxExaminees}{" "}
                    {isFull ? "(Full)" : "(Available)"}
                </div>
            );
        }
        return null;
    };

    // Table columns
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
        { title: "Email", dataIndex: "email", key: "email" },
        {
            title: "Assigned Date",
            dataIndex: "assignedDate",
            key: "assignedDate",
        },
        { title: "Time Slot", dataIndex: "timeSlot", key: "timeSlot" },
        {
            title: "Number of Examinees",
            dataIndex: "examineeCount",
            key: "examineeCount",
            render: (count, record) => `${count}/${record.maxExaminees}`,
        },
        { title: "Status", dataIndex: "status", key: "status" },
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
        { title: "Email", dataIndex: "email", key: "email" },
        {
            title: "Assigned Date",
            dataIndex: "assignedDate",
            key: "assignedDate",
        },
        { title: "Time Slot", dataIndex: "timeSlot", key: "timeSlot" },
        {
            title: "Number of Examinees",
            dataIndex: "examineeCount",
            key: "examineeCount",
            render: (count, record) => `${count}/${record.maxExaminees}`,
        },
        { title: "Status", dataIndex: "status", key: "status" },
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
                            dataSource={assignments}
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
                                assignments?
                            </p>
                        </Modal>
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
                                >
                                    Close
                                </Button>,
                            ]}
                            width={600}
                        >
                            {selectedAssignment && (
                                <div className="view-modal">
                                    <Title level={5} className="box-header">
                                        Examinees for {selectedAssignment.name}{" "}
                                        ({selectedAssignment.assignedDate},{" "}
                                        {selectedAssignment.timeSlot})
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
                            okText="Save"
                            cancelText="Cancel"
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
                                initialValues={{ maxExaminees: 20 }}
                            >
                                <Form.Item
                                    name="name"
                                    label="Name"
                                    rules={[
                                        {
                                            required: true,
                                            message: "Please enter Name",
                                        },
                                    ]}
                                >
                                    <Input />
                                </Form.Item>
                                <Form.Item
                                    name="email"
                                    label="Email"
                                    rules={[
                                        {
                                            required: true,
                                            message: "Please enter Email",
                                        },
                                        {
                                            type: "email",
                                            message: "Invalid email",
                                        },
                                    ]}
                                >
                                    <Input />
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
                                    <DatePicker
                                        style={{ width: "100%" }}
                                        dateRender={dateRender}
                                    />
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
                                <Form.Item
                                    name="maxExaminees"
                                    label="Max Examinees"
                                    rules={[
                                        {
                                            required: true,
                                            message:
                                                "Please enter max examinees",
                                        },
                                        {
                                            type: "number",
                                            min: 1,
                                            max: 50,
                                            message:
                                                "Max examinees must be between 1 and 50",
                                        },
                                    ]}
                                >
                                    <Input type="number" />
                                </Form.Item>
                                <Form.Item
                                    name="status"
                                    label="Status"
                                    rules={[
                                        {
                                            required: true,
                                            message: "Please select Status",
                                        },
                                    ]}
                                >
                                    <Select>
                                        <Option value="Active">Active</Option>
                                        <Option value="Unavailable">
                                            Unavailable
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
