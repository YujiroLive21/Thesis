import { useState, useEffect } from "react";
import {
    Button,
    Layout,
    theme,
    Card,
    Table,
    Typography,
    Modal,
    Select,
    Input,
    Space,
    Form,
    Checkbox,
    Upload,
    message,
    Alert,
} from "antd";
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SearchOutlined,
    UploadOutlined,
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faEye,
    faTrash,
    faEdit,
    faUndo,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../Sidebar";
import api from "../axiosInstance";
import "../../../sass/Admin/questionManagement.scss";

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const QuestionManagement = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [questions, setQuestions] = useState([]);
    const [archivedQuestions, setArchivedQuestions] = useState([]);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
    const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] =
        useState(false);
    const [isViewModalVisible, setIsViewModalVisible] = useState(false);
    const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);
    const [uploadErrors, setUploadErrors] = useState([]);
    const [viewingQuestion, setViewingQuestion] = useState(null);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [form] = Form.useForm();
    const [questionType, setQuestionType] = useState("Multiple Choice");
    const [choices, setChoices] = useState([""]);
    const [searchText, setSearchText] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("All");
    const [typeFilter, setTypeFilter] = useState("All");
    const [imageFile, setImageFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [fileList, setFileList] = useState([]);
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Fetch questions
    useEffect(() => {
        fetchQuestions();
        fetchArchivedQuestions();
    }, [searchText, subjectFilter, typeFilter]);

    const fetchQuestions = async () => {
        try {
            const response = await api.get("/api/admin/questions", {
                params: {
                    search: searchText,
                    subject: subjectFilter,
                    type: typeFilter,
                },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem(
                        "access_token"
                    )}`,
                },
            });
            setQuestions(response.data);
        } catch (error) {
            message.error(
                "Failed to fetch questions: " +
                    (error.response?.data?.message || error.message)
            );
        }
    };

    const fetchArchivedQuestions = async () => {
        try {
            const response = await api.get("/api/admin/questions/archived", {
                params: {
                    search: searchText,
                    subject: subjectFilter,
                    type: typeFilter,
                },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem(
                        "access_token"
                    )}`,
                },
            });
            setArchivedQuestions(response.data);
        } catch (error) {
            message.error(
                "Failed to fetch archived questions: " +
                    (error.response?.data?.message || error.message)
            );
        }
    };

    // Handle modal visibility
    const showAddModal = () => {
        setIsAddModalVisible(true);
        setChoices([""]);
        form.resetFields();
        setImageFile(null);
    };

    const showEditModal = (question) => {
        setEditingQuestion(question);
        setIsEditModalVisible(true);
        setQuestionType(question.type);
        setChoices(question.choices || [""]);
        setImageFile(
            question.image ? { name: question.image.split("/").pop() } : null
        );
        form.setFieldsValue({
            ...question,
            question_text: question.questionText,
            correct_answer: question.correctAnswer,
        });
    };

    const showArchiveModal = () => {
        setIsArchiveModalVisible(true);
    };

    const showArchiveViewModal = () => {
        setIsArchiveViewModalVisible(true);
    };

    const showViewModal = (question) => {
        setViewingQuestion(question);
        setIsViewModalVisible(true);
    };

    const showErrorModal = (errors) => {
        const formattedErrors = errors.map((error) => {
            if (
                error.includes("choices must be an array") ||
                error.includes("choices must have at least 1 items")
            ) {
                return `${error} Ensure Multiple Choice questions have A-D choices. For Fill in the Blank, include an underscore (_). For Problem Solving, provide a correct answer without choices. For Essay, omit choices and answer.`;
            } else if (error.includes("correct_answer is required")) {
                return `${error} Provide an answer for Multiple Choice, Fill in the Blank, or Problem Solving questions. Essay questions do not require an answer.`;
            } else if (error.includes("subject must be one of")) {
                return `${error} Use Math, Science, or English as the subject.`;
            }
            return error;
        });
        setUploadErrors(formattedErrors);
        setIsErrorModalVisible(true);
    };

    const handleAddCancel = () => {
        setIsAddModalVisible(false);
        form.resetFields();
        setChoices([""]);
        setImageFile(null);
    };

    const handleEditCancel = () => {
        setIsEditModalVisible(false);
        setEditingQuestion(null);
        form.resetFields();
        setChoices([""]);
        setImageFile(null);
    };

    const handleArchiveCancel = () => {
        setIsArchiveModalVisible(false);
    };

    const handleArchiveViewCancel = () => {
        setIsArchiveViewModalVisible(false);
    };

    const handleViewCancel = () => {
        setIsViewModalVisible(false);
        setViewingQuestion(null);
    };

    const handleErrorModalCancel = () => {
        setIsErrorModalVisible(false);
        setUploadErrors([]);
    };

    // Handle form submission
    const handleAddConfirm = async (values) => {
        const formData = new FormData();
        formData.append("subject", values.subject);
        formData.append("type", values.type);
        formData.append("question_text", values.question_text);
        if (values.type === "Multiple Choice") {
            formData.append(
                "choices",
                JSON.stringify(choices.filter((c) => c))
            );
            formData.append("correct_answer", values.correct_answer);
        } else if (
            values.type === "Fill in the Blank" ||
            values.type === "Problem Solving"
        ) {
            formData.append("correct_answer", values.correct_answer);
        }
        if (imageFile) {
            formData.append("image", imageFile);
        }

        try {
            const response = await api.post("/api/admin/questions", formData, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem(
                        "access_token"
                    )}`,
                    "Content-Type": "multipart/form-data",
                },
            });
            setQuestions([...questions, response.data.question]);
            message.success("Question added successfully");
            setIsAddModalVisible(false);
            form.resetFields();
            setChoices([""]);
            setImageFile(null);
        } catch (error) {
            message.error(
                "Failed to add question: " +
                    (error.response?.data?.message || error.message)
            );
        }
    };

    const handleEditConfirm = async (values) => {
        const formData = new FormData();
        formData.append("subject", values.subject);
        formData.append("type", values.type);
        formData.append("question_text", values.question_text);
        if (values.type === "Multiple Choice") {
            formData.append(
                "choices",
                JSON.stringify(choices.filter((c) => c))
            );
            formData.append("correct_answer", values.correct_answer);
        } else if (
            values.type === "Fill in the Blank" ||
            values.type === "Problem Solving"
        ) {
            formData.append("correct_answer", values.correct_answer);
        }
        if (imageFile) {
            formData.append("image", imageFile);
        }

        try {
            const response = await api.put(
                `/api/admin/questions/${editingQuestion.key}`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );
            setQuestions(
                questions.map((q) =>
                    q.key === editingQuestion.key ? response.data.question : q
                )
            );
            message.success("Question updated successfully");
            setIsEditModalVisible(false);
            setEditingQuestion(null);
            form.resetFields();
            setChoices([""]);
            setImageFile(null);
        } catch (error) {
            message.error(
                "Failed to update question: " +
                    (error.response?.data?.message || error.message)
            );
        }
    };

    // Handle file upload
    const handleUpload = async ({ file, fileList }) => {
        const allowedTypes = [".docx", ".pdf"];
        const fileExtension = file.name
            .slice(file.name.lastIndexOf("."))
            .toLowerCase();
        if (!allowedTypes.includes(fileExtension)) {
            message.error("Please upload a .docx or .pdf file.", 3);
            setFileList([]);
            return;
        }

        setUploading(true);
        setFileList(fileList);

        try {
            if (!file.size) {
                message.error("Uploaded file is empty.", 3);
                setFileList([]);
                setUploading(false);
                return;
            }

            const formData = new FormData();
            formData.append("file", file);
            const response = await api.post(
                "/api/admin/questions/parse-upload",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.questions.length > 0) {
                setQuestions([...questions, ...response.data.questions]);
                message.success(
                    `Successfully uploaded ${response.data.questions.length} question(s) from ${file.name}!`,
                    3
                );
            }

            if (response.data.errors.length > 0) {
                showErrorModal(response.data.errors);
            } else if (response.data.questions.length === 0) {
                message.error("No valid questions found in the file.", 3);
            }

            setFileList([]);
            setUploading(false);
        } catch (error) {
            if (error.response && error.response.status === 422) {
                showErrorModal(error.response.data.errors);
            } else {
                message.error(
                    "Failed to upload file: " +
                        (error.response?.data?.message || error.message),
                    3
                );
            }
            setFileList([]);
            setUploading(false);
        }
    };

    // Handle choices for Multiple Choice
    const handleAddChoice = () => {
        if (choices.length < 4) {
            setChoices([...choices, ""]);
        }
    };

    const handleChoiceChange = (index, value) => {
        const newChoices = [...choices];
        newChoices[index] = value;
        setChoices(newChoices);
    };

    const handleRemoveChoice = (index) => {
        const newChoices = choices.filter((_, i) => i !== index);
        setChoices(newChoices);
    };

    // Handle checkbox
    const handleCheckboxChange = (key, checked) => {
        const updatedQuestions = questions.map((q) =>
            q.key === key ? { ...q, selected: checked } : q
        );
        setQuestions(updatedQuestions);
    };

    const handleCheckAll = (checked) => {
        const updatedQuestions = questions.map((q) => ({
            ...q,
            selected: checked,
        }));
        setQuestions(updatedQuestions);
    };

    // Handle archive
    const handleArchive = async (question) => {
        try {
            await api.post(
                "/api/admin/questions/archive",
                { ids: [question.key] },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setQuestions(questions.filter((q) => q.key !== question.key));
            setArchivedQuestions([
                ...archivedQuestions,
                { ...question, selected: false },
            ]);
            message.success("Question archived successfully");
        } catch (error) {
            message.error(
                "Failed to archive question: " +
                    (error.response?.data?.message || error.message)
            );
        }
    };

    const handleArchiveAll = async () => {
        const selectedIds = questions
            .filter((q) => q.selected)
            .map((q) => q.key);
        if (selectedIds.length === 0) return;

        try {
            await api.post(
                "/api/admin/questions/archive",
                { ids: selectedIds },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setQuestions(questions.filter((q) => !q.selected));
            setArchivedQuestions([
                ...archivedQuestions,
                ...questions
                    .filter((q) => q.selected)
                    .map((q) => ({ ...q, selected: false })),
            ]);
            message.success("Questions archived successfully");
            setIsArchiveModalVisible(false);
        } catch (error) {
            message.error(
                "Failed to archive questions: " +
                    (error.response?.data?.message || error.message)
            );
        }
    };

    // Handle restore
    const handleRestore = async (question) => {
        try {
            await api.post(
                "/api/admin/questions/restore",
                { ids: [question.key] },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            setArchivedQuestions(
                archivedQuestions.filter((q) => q.key !== question.key)
            );
            setQuestions([...questions, { ...question, selected: false }]);
            message.success("Question restored successfully");
        } catch (error) {
            message.error(
                "Failed to restore question: " +
                    (error.response?.data?.message || error.message)
            );
        }
    };

    // Handle image upload
    const handleImageUpload = ({ file }) => {
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
            message.error("Please upload an image file (JPEG, PNG, etc.)");
            return;
        }
        setImageFile(file);
    };

    // Filter questions (handled server-side)
    const hasSelected = questions.some((q) => q.selected);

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
                        onClick={() => showViewModal(record)}
                    />
                    <Button
                        type="link"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => handleArchive(record)}
                    />
                    <Button
                        type="link"
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => showEditModal(record)}
                    />
                </Space>
            ),
            width: 120,
        },
        { title: "Subject", dataIndex: "subject", key: "subject" },
        { title: "Type", dataIndex: "type", key: "type" },
        {
            title: "Question Text",
            dataIndex: "questionText",
            key: "questionText",
        },
        {
            title: "Correct Answer",
            dataIndex: "correctAnswer",
            key: "correctAnswer",
        },
        {
            title: "Image",
            dataIndex: "image",
            key: "image",
            render: (image) => (image ? "Yes" : "No"),
        },
    ];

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
        { title: "Subject", dataIndex: "subject", key: "subject" },
        { title: "Type", dataIndex: "type", key: "type" },
        {
            title: "Question Text",
            dataIndex: "questionText",
            key: "questionText",
        },
        {
            title: "Correct Answer",
            dataIndex: "correctAnswer",
            key: "correctAnswer",
        },
        {
            title: "Image",
            dataIndex: "image",
            key: "image",
            render: (image) => (image ? "Yes" : "No"),
        },
    ];

    // Common form for Add/Edit
    const renderQuestionForm = (onFinish, title) => (
        <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item
                name="subject"
                label="Subject"
                rules={[{ required: true, message: "Please select a subject" }]}
            >
                <Select placeholder="Select subject">
                    <Option value="Math">Math</Option>
                    <Option value="Science">Science</Option>
                    <Option value="English">English</Option>
                </Select>
            </Form.Item>
            <Form.Item
                name="type"
                label="Question Type"
                rules={[
                    {
                        required: true,
                        message: "Please select a question type",
                    },
                ]}
            >
                <Select
                    placeholder="Select question type"
                    onChange={(value) => {
                        setQuestionType(value);
                        setChoices([""]);
                        form.setFieldsValue({ correct_answer: undefined });
                    }}
                >
                    <Option value="Multiple Choice">Multiple Choice</Option>
                    <Option value="Fill in the Blank">Fill in the Blank</Option>
                    <Option value="Problem Solving">Problem Solving</Option>
                    <Option value="Essay">Essay</Option>
                </Select>
            </Form.Item>
            <Form.Item name="image" label="Image (Optional)">
                <Upload
                    accept="image/*"
                    beforeUpload={() => false}
                    fileList={imageFile ? [imageFile] : []}
                    onChange={handleImageUpload}
                >
                    <Button icon={<UploadOutlined />}>Upload Image</Button>
                </Upload>
            </Form.Item>
            {questionType === "Multiple Choice" && (
                <>
                    <Form.Item
                        name="question_text"
                        label="Question"
                        rules={[
                            {
                                required: true,
                                message: "Please enter the question",
                            },
                        ]}
                    >
                        <TextArea rows={3} placeholder="Enter question" />
                    </Form.Item>
                    <Form.Item label="Choices">
                        {choices.map((choice, index) => (
                            <Space
                                key={index}
                                style={{ marginBottom: 8, display: "flex" }}
                                className="choice-input"
                            >
                                <Input
                                    value={choice}
                                    onChange={(e) =>
                                        handleChoiceChange(
                                            index,
                                            e.target.value
                                        )
                                    }
                                    placeholder={`Choice ${index + 1}`}
                                    style={{ width: 300 }}
                                />
                                {choices.length > 1 && (
                                    <Button
                                        type="link"
                                        onClick={() =>
                                            handleRemoveChoice(index)
                                        }
                                    >
                                        Remove
                                    </Button>
                                )}
                            </Space>
                        ))}
                        {choices.length < 4 && (
                            <Button type="dashed" onClick={handleAddChoice}>
                                + Add Choice
                            </Button>
                        )}
                    </Form.Item>
                    <Form.Item
                        name="correct_answer"
                        label="Correct Answer"
                        rules={[
                            {
                                required: true,
                                message: "Please select the correct answer",
                            },
                        ]}
                    >
                        <Select placeholder="Select correct answer">
                            {choices.map((choice, index) => (
                                <Option
                                    key={index}
                                    value={choice}
                                    disabled={!choice}
                                >
                                    {choice || `Choice ${index + 1}`}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                </>
            )}
            {questionType === "Fill in the Blank" && (
                <>
                    <Form.Item
                        name="question_text"
                        label="Question (Use _ for blank)"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter the question with _ for blank",
                            },
                        ]}
                    >
                        <TextArea
                            rows={3}
                            placeholder="Enter question with _ for blank"
                        />
                    </Form.Item>
                    <Form.Item
                        name="correct_answer"
                        label="Correct Answer"
                        rules={[
                            {
                                required: true,
                                message: "Please enter the correct answer",
                            },
                        ]}
                    >
                        <Input placeholder="Enter correct answer" />
                    </Form.Item>
                </>
            )}
            {questionType === "Problem Solving" && (
                <>
                    <Form.Item
                        name="question_text"
                        label="Problem Statement"
                        rules={[
                            {
                                required: true,
                                message: "Please enter the problem statement",
                            },
                        ]}
                    >
                        <TextArea
                            rows={3}
                            placeholder="Enter problem statement"
                        />
                    </Form.Item>
                    <Form.Item
                        name="correct_answer"
                        label="Correct Answer"
                        rules={[
                            {
                                required: true,
                                message: "Please enter the correct answer",
                            },
                        ]}
                    >
                        <Input placeholder="Enter correct answer" />
                    </Form.Item>
                </>
            )}
            {questionType === "Essay" && (
                <>
                    <Form.Item
                        name="question_text"
                        label="Question"
                        rules={[
                            {
                                required: true,
                                message: "Please enter the question",
                            },
                        ]}
                    >
                        <TextArea rows={3} placeholder="Enter essay question" />
                    </Form.Item>
                </>
            )}
            <Form.Item>
                <Space>
                    <Button type="primary" htmlType="submit">
                        Confirm
                    </Button>
                    <Button
                        onClick={
                            title === "Add New Question"
                                ? handleAddCancel
                                : handleEditCancel
                        }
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
                    <h3>Question Management</h3>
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
                                    placeholder="Search questions"
                                    value={searchText}
                                    onChange={(e) =>
                                        setSearchText(e.target.value)
                                    }
                                    style={{ width: 200 }}
                                />
                                <Select
                                    value={subjectFilter}
                                    style={{ width: 120 }}
                                    onChange={setSubjectFilter}
                                >
                                    <Option value="All">All Subjects</Option>
                                    <Option value="Math">Math</Option>
                                    <Option value="Science">Science</Option>
                                    <Option value="English">English</Option>
                                </Select>
                                <Select
                                    value={typeFilter}
                                    style={{ width: 150 }}
                                    onChange={setTypeFilter}
                                >
                                    <Option value="All">All Types</Option>
                                    <Option value="Multiple Choice">
                                        Multiple Choice
                                    </Option>
                                    <Option value="Fill in the Blank">
                                        Fill in the Blank
                                    </Option>
                                    <Option value="Problem Solving">
                                        Problem Solving
                                    </Option>
                                    <Option value="Essay">Essay</Option>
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
                                <Upload
                                    accept=".docx,.pdf"
                                    beforeUpload={() => false}
                                    fileList={fileList}
                                    onChange={handleUpload}
                                    disabled={uploading}
                                >
                                    <Button
                                        type="primary"
                                        icon={<UploadOutlined />}
                                        className="upload-button"
                                        loading={uploading}
                                    >
                                        {uploading ? "Uploading..." : "Upload"}
                                    </Button>
                                </Upload>
                                <Button
                                    type="primary"
                                    onClick={showAddModal}
                                    className="add-button"
                                >
                                    Add Question
                                </Button>
                                <Button
                                    type="primary"
                                    onClick={showArchiveViewModal}
                                    className="archive-button"
                                >
                                    Archive View
                                </Button>
                            </Space>
                        </Space>
                        <Table
                            columns={columns}
                            dataSource={questions}
                            pagination={{ pageSize: 10 }}
                            size="small"
                        />
                        <Modal
                            title="Add New Question"
                            open={isAddModalVisible}
                            onCancel={handleAddCancel}
                            footer={null}
                            width={600}
                        >
                            {renderQuestionForm(
                                handleAddConfirm,
                                "Add New Question"
                            )}
                        </Modal>
                        <Modal
                            title="Edit Question"
                            open={isEditModalVisible}
                            onCancel={handleEditCancel}
                            footer={null}
                            width={600}
                        >
                            {renderQuestionForm(
                                handleEditConfirm,
                                "Edit Question"
                            )}
                        </Modal>
                        <Modal
                            title="Confirm Archive"
                            open={isArchiveModalVisible}
                            onOk={handleArchiveAll}
                            onCancel={handleArchiveCancel}
                            okText="Yes"
                            cancelText="No"
                        >
                            <p>
                                Are you sure you want to archive all selected
                                questions?
                            </p>
                        </Modal>
                        <Modal
                            title="Archived Questions"
                            open={isArchiveViewModalVisible}
                            onCancel={handleArchiveViewCancel}
                            footer={[
                                <Button
                                    key="close"
                                    onClick={handleArchiveViewCancel}
                                >
                                    Close
                                </Button>,
                            ]}
                            width={800}
                        >
                            <Table
                                columns={archiveColumns}
                                dataSource={archivedQuestions}
                                pagination={{ pageSize: 10 }}
                                size="small"
                            />
                        </Modal>
                        <Modal
                            title="View Question"
                            open={isViewModalVisible}
                            onCancel={handleViewCancel}
                            footer={null}
                            closeIcon={<Button type="text">X</Button>}
                            width={600}
                        >
                            {viewingQuestion && (
                                <div style={{ padding: "16px 0" }}>
                                    <Title
                                        level={5}
                                        style={{ marginBottom: 16 }}
                                    >
                                        Subject: {viewingQuestion.subject}
                                    </Title>
                                    <Text
                                        strong
                                        style={{
                                            display: "block",
                                            marginBottom: 8,
                                        }}
                                    >
                                        Type: {viewingQuestion.type}
                                    </Text>
                                    <Text
                                        strong
                                        style={{
                                            display: "block",
                                            marginBottom: 8,
                                        }}
                                    >
                                        Question: {viewingQuestion.questionText}
                                    </Text>
                                    {viewingQuestion.choices && (
                                        <div style={{ marginBottom: 16 }}>
                                            <Text
                                                strong
                                                style={{
                                                    display: "block",
                                                    marginBottom: 8,
                                                }}
                                            >
                                                Choices:
                                            </Text>
                                            <ul
                                                style={{
                                                    listStyleType: "none",
                                                    padding: 0,
                                                    border: "1px solid #e8e8e8",
                                                    borderRadius: 4,
                                                    background: "#fafafa",
                                                }}
                                            >
                                                {viewingQuestion.choices.map(
                                                    (choice, index) => (
                                                        <li
                                                            key={index}
                                                            style={{
                                                                padding:
                                                                    "8px 16px",
                                                                borderBottom:
                                                                    index <
                                                                    viewingQuestion
                                                                        .choices
                                                                        .length -
                                                                        1
                                                                        ? "1px solid #e8e8e8"
                                                                        : "none",
                                                                background:
                                                                    choice ===
                                                                    viewingQuestion.correctAnswer
                                                                        ? "#e6f7e6"
                                                                        : "transparent",
                                                                color:
                                                                    choice ===
                                                                    viewingQuestion.correctAnswer
                                                                        ? "#389e0d"
                                                                        : "inherit",
                                                                fontWeight:
                                                                    choice ===
                                                                    viewingQuestion.correctAnswer
                                                                        ? "bold"
                                                                        : "normal",
                                                            }}
                                                        >
                                                            {String.fromCharCode(
                                                                65 + index
                                                            )}
                                                            . {choice}
                                                            {choice ===
                                                                viewingQuestion.correctAnswer && (
                                                                <span
                                                                    style={{
                                                                        marginLeft: 8,
                                                                    }}
                                                                >
                                                                    (Correct)
                                                                </span>
                                                            )}
                                                        </li>
                                                    )
                                                )}
                                            </ul>
                                        </div>
                                    )}
                                    <Text
                                        strong
                                        style={{
                                            display: "block",
                                            marginBottom: 8,
                                        }}
                                    >
                                        Correct Answer:{" "}
                                        {viewingQuestion.correctAnswer || "N/A"}
                                    </Text>
                                    {viewingQuestion.image && (
                                        <div>
                                            <Text
                                                strong
                                                style={{
                                                    display: "block",
                                                    marginBottom: 8,
                                                }}
                                            >
                                                Image:
                                            </Text>
                                            <img
                                                src={viewingQuestion.image}
                                                alt="Question"
                                                style={{
                                                    maxWidth: "100%",
                                                    maxHeight: 200,
                                                }}
                                                className="view-modal"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </Modal>
                        <Modal
                            title="Upload Errors"
                            open={isErrorModalVisible}
                            onCancel={handleErrorModalCancel}
                            footer={[
                                <Button
                                    key="close"
                                    onClick={handleErrorModalCancel}
                                >
                                    Close
                                </Button>,
                            ]}
                            width={600}
                        >
                            <div>
                                <Alert
                                    message="The following errors were found in the uploaded file:"
                                    type="error"
                                    showIcon
                                    style={{ marginBottom: 16 }}
                                />
                                <ul className="upload-error-list">
                                    {uploadErrors.map((error, index) => (
                                        <li key={index}>{error}</li>
                                    ))}
                                </ul>
                            </div>
                        </Modal>
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
};

export default QuestionManagement;
