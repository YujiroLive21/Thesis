import React, { useState, useEffect } from "react";
import {
    Layout,
    Card,
    Button,
    Space,
    theme,
    Input,
    InputNumber,
    Switch,
    Upload,
    Typography,
    Avatar,
    Modal,
    Table,
    message,
    Tabs,
} from "antd";
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    EditOutlined,
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faUndo } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import Sidebar from "../Sidebar";
import "../../../sass/Admin/systemSettings.scss";

const { Header, Sider, Content } = Layout;
const { Text, Title: TypographyTitle } = Typography;
const { TabPane } = Tabs;
const { Search } = Input;

const SystemSettings = () => {
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
    const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        systemName: "profile circle edit",
        senderEmail: "Fsuu.urios.edu.ph",
        maxQuestionsPerSubject: { English: 20, Math: 30, Science: 25 },
        randomizeQuestions: true,
        randomizeChoices: true,
        lockFullscreen: false,
        preventTabSwitching: false,
        sessionTimeout: 30,
    });
    const [archivedSubjects, setArchivedSubjects] = useState({});
    const [tempMaxQuestions, setTempMaxQuestions] = useState(
        formData.maxQuestionsPerSubject
    );
    const [editingSubject, setEditingSubject] = useState(null);
    const [editingSubjectName, setEditingSubjectName] = useState("");
    const [newSubjectName, setNewSubjectName] = useState("");
    const [newSubjectMaxQuestions, setNewSubjectMaxQuestions] = useState(20);
    const [logo, setLogo] = useState(null);
    const [searchSubjectText, setSearchSubjectText] = useState("");
    const [searchArchiveText, setSearchArchiveText] = useState("");
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    useEffect(() => {
        console.log("SystemSettings component mounted");
        console.log("Form data:", formData);
        console.log("Logo:", logo);
    }, [formData, logo]);

    const handleFormChange = (key, value) => {
        setFormData({ ...formData, [key]: value });
    };

    const handleLogoUpload = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            setLogo(e.target.result);
        };
        reader.readAsDataURL(file);
        return false; // Prevent default upload behavior
    };

    const handleAddSubjectModalOpen = (subject = null) => {
        if (subject) {
            setEditingSubject(subject);
            setEditingSubjectName(subject);
            setNewSubjectMaxQuestions(tempMaxQuestions[subject]);
        } else {
            setEditingSubject(null);
            setEditingSubjectName("");
            setNewSubjectName("");
            setNewSubjectMaxQuestions(20);
        }
        setIsAddSubjectModalOpen(true);
    };

    const handleAddSubjectModalSave = () => {
        if (editingSubject) {
            // Editing existing subject
            if (!editingSubjectName.trim()) {
                message.error("Subject name cannot be empty");
                return;
            }
            if (
                editingSubjectName !== editingSubject &&
                tempMaxQuestions[editingSubjectName]
            ) {
                message.error("Subject name already exists");
                return;
            }
            if (
                !Number.isInteger(newSubjectMaxQuestions) ||
                newSubjectMaxQuestions < 1
            ) {
                message.error("Max questions must be a positive integer");
                return;
            }
            const { [editingSubject]: _, ...remaining } = tempMaxQuestions;
            const updatedMaxQuestions = {
                ...remaining,
                [editingSubjectName]: newSubjectMaxQuestions,
            };
            setTempMaxQuestions(updatedMaxQuestions);
            setFormData({
                ...formData,
                maxQuestionsPerSubject: updatedMaxQuestions,
            });
            message.success("Subject updated successfully");
        } else {
            // Adding new subject
            if (!newSubjectName.trim()) {
                message.error("Subject name cannot be empty");
                return;
            }
            if (tempMaxQuestions[newSubjectName]) {
                message.error("Subject already exists");
                return;
            }
            if (
                !Number.isInteger(newSubjectMaxQuestions) ||
                newSubjectMaxQuestions < 1
            ) {
                message.error("Max questions must be a positive integer");
                return;
            }
            const updatedMaxQuestions = {
                ...tempMaxQuestions,
                [newSubjectName]: newSubjectMaxQuestions,
            };
            setTempMaxQuestions(updatedMaxQuestions);
            setFormData({
                ...formData,
                maxQuestionsPerSubject: updatedMaxQuestions,
            });
            message.success("Subject added successfully");
        }
        setEditingSubject(null);
        setEditingSubjectName("");
        setNewSubjectName("");
        setNewSubjectMaxQuestions(20);
        setIsAddSubjectModalOpen(false);
    };

    const handleAddSubjectModalCancel = () => {
        setEditingSubject(null);
        setEditingSubjectName("");
        setNewSubjectName("");
        setNewSubjectMaxQuestions(20);
        setIsAddSubjectModalOpen(false);
    };

    const handleArchiveModalOpen = () => {
        setSearchArchiveText("");
        setIsArchiveModalOpen(true);
    };

    const handleArchiveModalCancel = () => {
        setSearchArchiveText("");
        setIsArchiveModalOpen(false);
    };

    const handleMaxQuestionsChange = (subject, value) => {
        if (!Number.isInteger(value) || value < 1) {
            message.error("Max questions must be a positive integer");
            return;
        }
        const updatedMaxQuestions = { ...tempMaxQuestions, [subject]: value };
        setTempMaxQuestions(updatedMaxQuestions);
        setFormData({
            ...formData,
            maxQuestionsPerSubject: updatedMaxQuestions,
        });
    };

    const handleEditSubject = (subject) => {
        setEditingSubject(subject);
        setEditingSubjectName(subject);
        handleAddSubjectModalOpen(subject);
    };

    const handleArchiveSubject = (subject) => {
        const { [subject]: maxQuestions, ...remaining } = tempMaxQuestions;
        setTempMaxQuestions(remaining);
        setFormData({
            ...formData,
            maxQuestionsPerSubject: remaining,
        });
        setArchivedSubjects({ ...archivedSubjects, [subject]: maxQuestions });
        setEditingSubject(null);
        message.success("Subject archived successfully");
    };

    const handleRestoreSubject = (subject) => {
        const maxQuestions = archivedSubjects[subject];
        const { [subject]: _, ...remainingArchived } = archivedSubjects;
        setArchivedSubjects(remainingArchived);
        const updatedMaxQuestions = {
            ...tempMaxQuestions,
            [subject]: maxQuestions,
        };
        setTempMaxQuestions(updatedMaxQuestions);
        setFormData({
            ...formData,
            maxQuestionsPerSubject: updatedMaxQuestions,
        });
        message.success("Subject restored successfully");
    };

    const subjectColumns = [
        {
            title: "Action",
            key: "action",
            render: (_, record) => (
                <Space>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEditSubject(record.subject)}
                    />
                    <Button
                        type="link"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => handleArchiveSubject(record.subject)}
                    />
                </Space>
            ),
            width: 100,
        },
        {
            title: "Subject Name",
            dataIndex: "subject",
            key: "subject",
            sorter: (a, b) => a.subject.localeCompare(b.subject),
        },
        {
            title: "Number of Questions",
            dataIndex: "maxQuestions",
            key: "maxQuestions",
            render: (value, record) =>
                editingSubject === record.subject ? (
                    <InputNumber
                        min={1}
                        value={value}
                        onChange={(val) =>
                            handleMaxQuestionsChange(record.subject, val)
                        }
                        style={{ width: "100px" }}
                    />
                ) : (
                    <Text>{value}</Text>
                ),
        },
    ];

    let filteredMaxQuestionsData = Object.entries(tempMaxQuestions).map(
        ([subject, maxQuestions], index) => ({
            key: index,
            subject,
            maxQuestions,
        })
    );

    if (searchSubjectText) {
        filteredMaxQuestionsData = filteredMaxQuestionsData.filter((item) =>
            item.subject.toLowerCase().includes(searchSubjectText.toLowerCase())
        );
    }

    const archiveColumns = [
        {
            title: "Action",
            key: "action",
            render: (_, record) => (
                <Button
                    type="link"
                    icon={<FontAwesomeIcon icon={faUndo} />}
                    onClick={() => handleRestoreSubject(record.subject)}
                />
            ),
            width: 100,
        },
        {
            title: "Subject Name",
            dataIndex: "subject",
            key: "subject",
            sorter: (a, b) => a.subject.localeCompare(b.subject),
        },
        {
            title: "Number of Questions",
            dataIndex: "maxQuestions",
            key: "maxQuestions",
            render: (value) => <Text>{value}</Text>,
        },
    ];

    let filteredArchivedData = Object.entries(archivedSubjects).map(
        ([subject, maxQuestions], index) => ({
            key: index,
            subject,
            maxQuestions,
        })
    );

    if (searchArchiveText) {
        filteredArchivedData = filteredArchivedData.filter((item) =>
            item.subject.toLowerCase().includes(searchArchiveText.toLowerCase())
        );
    }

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
                    <h3>System Settings</h3>
                    <Tabs defaultActiveKey="1" type="card">
                        <TabPane tab="General" key="1">
                            <Card title="General Settings" variant="outlined">
                                <Space
                                    direction="vertical"
                                    size="large"
                                    style={{ width: "100%" }}
                                >
                                    <div className="avatar-container">
                                        <Upload
                                            accept="image/*"
                                            name="logo"
                                            showUploadList={false}
                                            beforeUpload={handleLogoUpload}
                                        >
                                            <div className="avatar-wrapper">
                                                <Avatar
                                                    size={100}
                                                    src={
                                                        logo ||
                                                        "https://via.placeholder.com/80"
                                                    }
                                                    className="avatar"
                                                />
                                                <div className="avatar-edit-icon">
                                                    <EditOutlined />
                                                </div>
                                            </div>
                                        </Upload>
                                    </div>
                                    <div className="form-item">
                                        <Text>System Name</Text>
                                        <Input
                                            value={formData.systemName}
                                            onChange={(e) =>
                                                handleFormChange(
                                                    "systemName",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="form-item">
                                        <Text>Sender Email</Text>
                                        <Input
                                            value={formData.senderEmail}
                                            onChange={(e) =>
                                                handleFormChange(
                                                    "senderEmail",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </div>
                                </Space>
                            </Card>
                        </TabPane>
                        <TabPane tab="Subjects" key="2">
                            <Card title="Subject Settings" variant="outlined">
                                <Space
                                    direction="vertical"
                                    size="large"
                                    style={{ width: "100%" }}
                                >
                                    <Space
                                        direction="horizontal"
                                        style={{
                                            width: "100%",
                                            justifyContent: "space-between",
                                        }}
                                    >
                                        <Search
                                            placeholder="Search subjects"
                                            onChange={(e) =>
                                                setSearchSubjectText(
                                                    e.target.value
                                                )
                                            }
                                            style={{ width: 200 }}
                                            allowClear
                                        />
                                        <Space>
                                            <Button
                                                type="primary"
                                                onClick={() =>
                                                    handleAddSubjectModalOpen(
                                                        null
                                                    )
                                                }
                                                className="add-subject-button"
                                            >
                                                Add New Subject
                                            </Button>
                                            <Button
                                                type="primary"
                                                onClick={handleArchiveModalOpen}
                                                className="view-archive-button"
                                            >
                                                View Archive
                                            </Button>
                                        </Space>
                                    </Space>
                                    <Table
                                        columns={subjectColumns}
                                        dataSource={filteredMaxQuestionsData}
                                        pagination={false}
                                        rowKey="key"
                                    />
                                    <div className="form-item">
                                        <Text>Randomize Question Order</Text>
                                        <Space>
                                            <Switch
                                                checked={
                                                    formData.randomizeQuestions
                                                }
                                                onChange={(checked) =>
                                                    handleFormChange(
                                                        "randomizeQuestions",
                                                        checked
                                                    )
                                                }
                                                className={
                                                    formData.randomizeQuestions
                                                        ? "switch-enable"
                                                        : "switch-disable"
                                                }
                                            />
                                            <Text
                                                className={
                                                    formData.randomizeQuestions
                                                        ? "enable-text"
                                                        : "disable-text"
                                                }
                                            >
                                                {formData.randomizeQuestions
                                                    ? "Enable"
                                                    : "Disable"}
                                            </Text>
                                        </Space>
                                    </div>
                                    <div className="form-item">
                                        <Text>Randomize Choices</Text>
                                        <Space>
                                            <Switch
                                                checked={
                                                    formData.randomizeChoices
                                                }
                                                onChange={(checked) =>
                                                    handleFormChange(
                                                        "randomizeChoices",
                                                        checked
                                                    )
                                                }
                                                className={
                                                    formData.randomizeChoices
                                                        ? "switch-enable"
                                                        : "switch-disable"
                                                }
                                            />
                                            <Text
                                                className={
                                                    formData.randomizeChoices
                                                        ? "enable-text"
                                                        : "disable-text"
                                                }
                                            >
                                                {formData.randomizeChoices
                                                    ? "Enable"
                                                    : "Disable"}
                                            </Text>
                                        </Space>
                                    </div>
                                </Space>
                            </Card>
                        </TabPane>
                        <TabPane tab="Security" key="3">
                            <Card title="Security Settings" variant="outlined">
                                <Space
                                    direction="vertical"
                                    size="large"
                                    style={{ width: "100%" }}
                                >
                                    <div className="form-item">
                                        <Text>
                                            Lock Fullscreen Mode Required
                                        </Text>
                                        <Space>
                                            <Switch
                                                checked={
                                                    formData.lockFullscreen
                                                }
                                                onChange={(checked) =>
                                                    handleFormChange(
                                                        "lockFullscreen",
                                                        checked
                                                    )
                                                }
                                                className={
                                                    formData.lockFullscreen
                                                        ? "switch-enable"
                                                        : "switch-disable"
                                                }
                                            />
                                            <Text
                                                className={
                                                    formData.lockFullscreen
                                                        ? "enable-text"
                                                        : "disable-text"
                                                }
                                            >
                                                {formData.lockFullscreen
                                                    ? "Enable"
                                                    : "Disable"}
                                            </Text>
                                        </Space>
                                    </div>
                                    <div className="form-item">
                                        <Text>Prevent Tab Switching</Text>
                                        <Space>
                                            <Switch
                                                checked={
                                                    formData.preventTabSwitching
                                                }
                                                onChange={(checked) =>
                                                    handleFormChange(
                                                        "preventTabSwitching",
                                                        checked
                                                    )
                                                }
                                                className={
                                                    formData.preventTabSwitching
                                                        ? "switch-enable"
                                                        : "switch-disable"
                                                }
                                            />
                                            <Text
                                                className={
                                                    formData.preventTabSwitching
                                                        ? "enable-text"
                                                        : "disable-text"
                                                }
                                            >
                                                {formData.preventTabSwitching
                                                    ? "Enable"
                                                    : "Disable"}
                                            </Text>
                                        </Space>
                                    </div>
                                    <div className="form-item">
                                        <Text>
                                            Session Timeout Duration (In
                                            Minutes)
                                        </Text>
                                        <InputNumber
                                            min={1}
                                            value={formData.sessionTimeout}
                                            onChange={(value) =>
                                                handleFormChange(
                                                    "sessionTimeout",
                                                    value
                                                )
                                            }
                                            style={{ width: "200px" }}
                                        />
                                    </div>
                                </Space>
                            </Card>
                        </TabPane>
                    </Tabs>
                    <Modal
                        title={
                            editingSubject ? "Edit Subject" : "Add New Subject"
                        }
                        open={isAddSubjectModalOpen}
                        onOk={handleAddSubjectModalSave}
                        onCancel={handleAddSubjectModalCancel}
                        okText={editingSubject ? "Save" : "Add"}
                        cancelText="Cancel"
                        okButtonProps={{ className: "modal-save-button" }}
                        cancelButtonProps={{ className: "modal-cancel-button" }}
                    >
                        <Space
                            direction="vertical"
                            size="middle"
                            style={{ width: "100%" }}
                        >
                            <div className="form-item">
                                <Text>Subject Name</Text>
                                <Input
                                    placeholder="Enter subject name"
                                    value={
                                        editingSubject
                                            ? editingSubjectName
                                            : newSubjectName
                                    }
                                    onChange={(e) =>
                                        editingSubject
                                            ? setEditingSubjectName(
                                                  e.target.value
                                              )
                                            : setNewSubjectName(e.target.value)
                                    }
                                    style={{ width: "200px" }}
                                />
                            </div>
                            <div className="form-item">
                                <Text>Max Questions</Text>
                                <InputNumber
                                    min={1}
                                    value={newSubjectMaxQuestions}
                                    onChange={(value) =>
                                        setNewSubjectMaxQuestions(value)
                                    }
                                    style={{ width: "100px" }}
                                />
                            </div>
                        </Space>
                    </Modal>
                    <Modal
                        title="Archived Subjects"
                        open={isArchiveModalOpen}
                        onCancel={handleArchiveModalCancel}
                        footer={null}
                    >
                        <Search
                            placeholder="Search archived subjects"
                            onChange={(e) =>
                                setSearchArchiveText(e.target.value)
                            }
                            style={{ marginBottom: 16, width: "100%" }}
                            allowClear
                        />
                        <Table
                            columns={archiveColumns}
                            dataSource={filteredArchivedData}
                            pagination={false}
                            rowKey="key"
                        />
                    </Modal>
                </Content>
            </Layout>
        </Layout>
    );
};

export default SystemSettings;
