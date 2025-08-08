import { useState } from "react";
import {
    Button,
    Layout,
    theme,
    Card,
    Table,
    Typography,
    Modal,
    Select,
    Radio,
    Input,
    Space,
    Form,
    Checkbox,
    Upload,
    message,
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
import "../../../sass/Admin/questionManagement.scss";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// Initial questions
const initialQuestions = [
    {
        key: "1",
        subject: "Math",
        type: "Multiple Choice",
        questionText: "What is 2 + 2?",
        valid: true,
        correctAnswer: "4",
        choices: ["2", "3", "4", "5"],
        includeImage: "No",
        selected: false,
    },
    {
        key: "2",
        subject: "Science",
        type: "Fill in the Blank",
        questionText: "The chemical symbol for water is _.",
        valid: true,
        correctAnswer: "H2O",
        includeImage: "No",
        selected: false,
    },
];

// Simulated parsed questions for successful upload (matches .docx sample)
const parsedQuestionsSuccess = [
    {
        key: "parsed1",
        subject: "English",
        type: "Multiple Choice",
        questionText: "What is big?",
        valid: true,
        correctAnswer: "big",
        choices: ["ball", "small", "big", "dog"],
        includeImage: "No",
        selected: false,
    },
    {
        key: "parsed2",
        subject: "Math",
        type: "Multiple Choice",
        questionText: "What is big?",
        valid: true,
        correctAnswer: "big",
        choices: ["ball", "small", "big", "dog"],
        includeImage: "No",
        selected: false,
    },
];

// Simulated parsed questions with errors (matches .docx sample)
const parsedQuestionsError = [
    {
        key: "error1",
        subject: "History",
        type: "Multiple Choice",
        questionText: "Who discovered America?",
        valid: false,
        correctAnswer: "ferdinand magellan",
        choices: [
            "christopher columbus",
            "leif eriksson",
            "ferdinand magellan",
        ],
        includeImage: "No",
        errors: ["Missing one choice (requires 4)"],
    },
];

const QuestionManagement = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [questions, setQuestions] = useState(initialQuestions);
    const [archivedQuestions, setArchivedQuestions] = useState([]);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
    const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] =
        useState(false);
    const [isUploadErrorModalVisible, setIsUploadErrorModalVisible] =
        useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [uploadErrors, setUploadErrors] = useState([]);
    const [uploadFilename, setUploadFilename] = useState("");
    const [fileList, setFileList] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [form] = Form.useForm();
    const [questionType, setQuestionType] = useState("Multiple Choice");
    const [choices, setChoices] = useState([""]);
    const [searchText, setSearchText] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("All");
    const [typeFilter, setTypeFilter] = useState("All");
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Generate unique key
    const generateUniqueKey = () =>
        Date.now().toString() + Math.random().toString(36).substr(2, 9);

    // Handle modal visibility
    const showAddModal = () => {
        setIsAddModalVisible(true);
        setChoices([""]);
        form.resetFields();
    };

    const showEditModal = (question) => {
        setEditingQuestion(question);
        setIsEditModalVisible(true);
        setQuestionType(question.type);
        setChoices(question.choices || [""]);
        form.setFieldsValue({
            ...question,
            correctAnswer:
                question.correctAnswer === "N/A"
                    ? undefined
                    : question.correctAnswer,
        });
    };

    const showArchiveModal = () => {
        setIsArchiveModalVisible(true);
    };

    const showArchiveViewModal = () => {
        setIsArchiveViewModalVisible(true);
    };

    const handleAddCancel = () => {
        setIsAddModalVisible(false);
        form.resetFields();
        setChoices([""]);
    };

    const handleEditCancel = () => {
        setIsEditModalVisible(false);
        setEditingQuestion(null);
        form.resetFields();
        setChoices([""]);
    };

    const handleArchiveCancel = () => {
        setIsArchiveModalVisible(false);
    };

    const handleArchiveViewCancel = () => {
        setIsArchiveViewModalVisible(false);
    };

    const handleUploadErrorCancel = () => {
        setIsUploadErrorModalVisible(false);
        setUploadErrors([]);
        setUploadFilename("");
        setFileList([]);
        form.resetFields();
        setChoices([""]);
    };

    const handleUploadSkipErrors = () => {
        if (parsedQuestionsSuccess.length > 0) {
            const newQuestions = parsedQuestionsSuccess.map((q) => ({
                ...q,
                key: generateUniqueKey(),
            }));
            setQuestions([...questions, ...newQuestions]);
            message.success(
                `Successfully added ${newQuestions.length} valid question(s) from ${uploadFilename}!`,
                3
            );
        }
        setIsUploadErrorModalVisible(false);
        setUploadErrors([]);
        setUploadFilename("");
        setFileList([]);
        form.resetFields();
        setChoices([""]);
    };

    // Handle form submission
    const handleAddConfirm = (values) => {
        const newQuestion = {
            key: generateUniqueKey(),
            ...values,
            choices: questionType === "Multiple Choice" ? choices : undefined,
            valid: true,
            selected: false,
        };
        setQuestions([...questions, newQuestion]);
        setIsAddModalVisible(false);
        form.resetFields();
        setChoices([""]);
    };

    const handleEditConfirm = (values) => {
        const updatedQuestions = questions.map((q) =>
            q.key === editingQuestion.key
                ? {
                      ...q,
                      ...values,
                      choices:
                          questionType === "Multiple Choice"
                              ? choices
                              : undefined,
                  }
                : q
        );
        setQuestions(updatedQuestions);
        setIsEditModalVisible(false);
        setEditingQuestion(null);
        form.resetFields();
        setChoices([""]);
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
    const handleArchive = (question) => {
        setQuestions(questions.filter((q) => q.key !== question.key));
        setArchivedQuestions([
            ...archivedQuestions,
            { ...question, selected: false },
        ]);
    };

    const handleArchiveAll = () => {
        const selectedQuestions = questions.filter((q) => q.selected);
        setQuestions(questions.filter((q) => !q.selected));
        setArchivedQuestions([
            ...archivedQuestions,
            ...selectedQuestions.map((q) => ({ ...q, selected: false })),
        ]);
        setIsArchiveModalVisible(false);
    };

    // Handle restore
    const handleRestore = (question) => {
        setArchivedQuestions(
            archivedQuestions.filter((q) => q.key !== question.key)
        );
        setQuestions([...questions, { ...question, selected: false }]);
    };

    // Handle upload
    const handleUpload = ({ file, fileList }) => {
        // Validate file type
        const allowedTypes = [".doc", ".docx", ".pdf"];
        const fileExtension = file.name
            .slice(file.name.lastIndexOf("."))
            .toLowerCase();
        if (!allowedTypes.includes(fileExtension)) {
            message.error("Please upload a .doc, .docx, or .pdf file.", 3);
            setFileList([]);
            return;
        }

        setUploading(true);
        setFileList(fileList);
        setUploadFilename(file.name || "uploaded_file.docx");

        // Simulate parsing with a delay
        setTimeout(() => {
            // Check for empty file (simulated)
            if (!file.size) {
                message.error("Uploaded file is empty.", 3);
                setFileList([]);
                setUploading(false);
                return;
            }

            const isSuccess = Math.random() > 0.5; // 50% success rate for demo
            if (isSuccess && parsedQuestionsSuccess.length > 0) {
                const newQuestions = parsedQuestionsSuccess.map((q) => ({
                    ...q,
                    key: generateUniqueKey(),
                }));
                setQuestions([...questions, ...newQuestions]);
                message.success(
                    `Successfully uploaded ${newQuestions.length} question(s) from ${file.name}!`,
                    3
                );
                setFileList([]);
            } else {
                const errorQuestions = parsedQuestionsError.map((q) => ({
                    ...q,
                    key: generateUniqueKey(),
                }));
                setUploadErrors(errorQuestions);
                setIsUploadErrorModalVisible(true);
                if (errorQuestions.length > 0) {
                    setQuestionType(errorQuestions[0].type);
                    setChoices(errorQuestions[0].choices || [""]);
                    form.setFieldsValue({
                        ...errorQuestions[0],
                        correctAnswer:
                            errorQuestions[0].correctAnswer === "N/A"
                                ? undefined
                                : errorQuestions[0].correctAnswer,
                    });
                }
                message.error(
                    `Upload failed due to errors in ${file.name}. Please correct the issues.`,
                    3
                );
            }
            setUploading(false);
        }, 1000);
    };

    // Handle upload error correction
    const handleUploadErrorConfirm = (values) => {
        const correctedQuestion = {
            key: generateUniqueKey(),
            ...values,
            choices: questionType === "Multiple Choice" ? choices : undefined,
            valid: true,
            selected: false,
        };
        setQuestions([...questions, correctedQuestion]);
        const remainingErrors = uploadErrors.filter(
            (e) => e.key !== form.getFieldValue("key")
        );
        setUploadErrors(remainingErrors);
        form.resetFields();
        setChoices([""]);
        if (remainingErrors.length === 0) {
            setIsUploadErrorModalVisible(false);
            setUploadFilename("");
            setFileList([]);
            message.success("All errors corrected and questions added!", 3);
        } else {
            const nextError = remainingErrors[0];
            setQuestionType(nextError.type);
            setChoices(nextError.choices || [""]);
            form.setFieldsValue({
                ...nextError,
                correctAnswer:
                    nextError.correctAnswer === "N/A"
                        ? undefined
                        : nextError.correctAnswer,
            });
        }
    };

    // Filter and search
    const filteredQuestions = questions.filter((q) => {
        const matchesSearch = q.questionText
            .toLowerCase()
            .includes(searchText.toLowerCase());
        const matchesSubject =
            subjectFilter === "All" || q.subject === subjectFilter;
        const matchesType = typeFilter === "All" || q.type === typeFilter;
        return matchesSearch && matchesSubject && matchesType;
    });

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
                        onClick={() => alert(`View ${record.questionText}`)}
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
            title: "Valid",
            dataIndex: "valid",
            key: "valid",
            render: (valid) => <Text>{valid ? "Yes" : "No"}</Text>,
        },
        {
            title: "Correct Answer",
            dataIndex: "correctAnswer",
            key: "correctAnswer",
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
            title: "Valid",
            dataIndex: "valid",
            key: "valid",
            render: (valid) => <Text>{valid ? "Yes" : "No"}</Text>,
        },
        {
            title: "Correct Answer",
            dataIndex: "correctAnswer",
            key: "correctAnswer",
        },
    ];

    // Common form for Add/Edit/Upload Error
    const renderQuestionForm = (onFinish, title) => (
        <Form form={form} layout="vertical" onFinish={onFinish}>
            {title === "Upload Error" && (
                <Form.Item name="key" hidden>
                    <Input />
                </Form.Item>
            )}
            <Form.Item
                name="subject"
                label="Subject"
                rules={[{ required: true, message: "Please select a subject" }]}
            >
                <Select placeholder="Select subject">
                    <Option value="Math">Math</Option>
                    <Option value="Science">Science</Option>
                    <Option value="English">English</Option>
                    <Option value="History">History</Option>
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
                        form.setFieldsValue({ correctAnswer: undefined });
                    }}
                >
                    <Option value="Multiple Choice">Multiple Choice</Option>
                    <Option value="Fill in the Blank">Fill in the Blank</Option>
                    <Option value="Problem Solving">Problem Solving</Option>
                    <Option value="Essay">Essay</Option>
                </Select>
            </Form.Item>
            <Form.Item
                name="includeImage"
                label="Include Image"
                rules={[{ required: true, message: "Please select an option" }]}
            >
                <Radio.Group>
                    <Radio value="Yes">Yes</Radio>
                    <Radio value="No">No</Radio>
                </Radio.Group>
            </Form.Item>
            {form.getFieldValue("includeImage") === "Yes" && (
                <Form.Item>
                    <Button
                        type="dashed"
                        onClick={() => alert("Upload image (placeholder)")}
                    >
                        Attach Image
                    </Button>
                </Form.Item>
            )}
            {questionType === "Multiple Choice" && (
                <>
                    <Form.Item
                        name="questionText"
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
                        name="correctAnswer"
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
                        name="questionText"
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
                        name="correctAnswer"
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
                        name="questionText"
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
                        name="correctFormula"
                        label="Correct Formula"
                        rules={[
                            {
                                required: true,
                                message: "Please enter the correct formula",
                            },
                        ]}
                    >
                        <Input placeholder="Enter correct formula" />
                    </Form.Item>
                    <Form.Item
                        name="correctAnswer"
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
                        name="questionText"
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
                    <Form.Item
                        name="description"
                        label="Description (Optional)"
                    >
                        <TextArea
                            rows={3}
                            placeholder="Enter optional description"
                        />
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
                                : title === "Edit Question"
                                ? handleEditCancel
                                : handleUploadErrorCancel
                        }
                    >
                        Back
                    </Button>
                    {title === "Upload Error" && (
                        <Button onClick={handleUploadSkipErrors}>
                            Skip Errors and Add Valid Questions
                        </Button>
                    )}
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
                                    <Option value="History">History</Option>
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
                                    accept=".doc,.docx,.pdf"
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
                            dataSource={filteredQuestions}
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
                            title={`Upload Error - Correct Parsed Questions from ${uploadFilename}`}
                            open={isUploadErrorModalVisible}
                            onCancel={handleUploadErrorCancel}
                            footer={null}
                            width={600}
                        >
                            {uploadErrors.length > 0 ? (
                                <>
                                    <p>
                                        Correcting question{" "}
                                        {uploadErrors.findIndex(
                                            (e) =>
                                                e.key ===
                                                form.getFieldValue("key")
                                        ) + 1}{" "}
                                        of {uploadErrors.length}.{" "}
                                        {parsedQuestionsSuccess.length > 0 && (
                                            <span>
                                                {parsedQuestionsSuccess.length}{" "}
                                                valid question(s) can be added
                                                after correcting errors.
                                            </span>
                                        )}
                                    </p>
                                    <ul>
                                        {uploadErrors
                                            .find(
                                                (e) =>
                                                    e.key ===
                                                    form.getFieldValue("key")
                                            )
                                            ?.errors.map((error, index) => (
                                                <li
                                                    key={index}
                                                    style={{ color: "red" }}
                                                >
                                                    {error}
                                                </li>
                                            ))}
                                    </ul>
                                    {renderQuestionForm(
                                        handleUploadErrorConfirm,
                                        "Upload Error"
                                    )}
                                </>
                            ) : (
                                <p>No errors to correct.</p>
                            )}
                        </Modal>
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
};

export default QuestionManagement;
