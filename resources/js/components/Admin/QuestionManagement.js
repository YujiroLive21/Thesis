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
    DownloadOutlined,
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faTrash,
    faEdit,
    faUndo,
    faList,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../Sidebar";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/build/pdf";
import "../../../sass/Admin/questionManagement.scss";

// Set up pdf.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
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
        image: null,
        selected: false,
    },
    {
        key: "2",
        subject: "Science",
        type: "Fill in the Blank",
        questionText: "The chemical symbol for water is _.",
        valid: true,
        correctAnswer: "H2O",
        image: null,
        selected: false,
    },
];

// Function to parse document content
const parseDocumentContent = async (file, fileExtension) => {
    try {
        let text = "";

        // Read file as ArrayBuffer
        const arrayBuffer = await file.arrayBuffer();

        if (fileExtension === ".docx") {
            // Parse Word document (.docx only)
            const result = await mammoth.extractRawText({ arrayBuffer });
            text = result.value;
        } else if (fileExtension === ".pdf") {
            // Parse PDF using pdf.js
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            let pdfText = "";
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                pdfText +=
                    textContent.items.map((item) => item.str).join(" ") + "\n";
            }
            text = pdfText;
        } else {
            throw new Error(
                "Unsupported file format. Only .docx and .pdf are supported."
            );
        }

        // Parse text into questions
        const lines = text
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line);
        const questions = [];
        let currentQuestion = null;
        let currentChoices = [];
        let currentSubject = "Unknown";

        for (const line of lines) {
            if (line.match(/^Subject:\s*(.+)$/)) {
                currentSubject = line.replace(/^Subject:\s*/, "").trim();
                if (!["Math", "Science", "English"].includes(currentSubject)) {
                    currentSubject = "Unknown"; // Fallback if subject is invalid
                }
            } else if (line.match(/^Q\d+\./)) {
                if (currentQuestion) {
                    questions.push({
                        key:
                            Date.now().toString() +
                            Math.random().toString(36).substr(2, 9),
                        subject: currentSubject,
                        type:
                            currentChoices.length > 0
                                ? "Multiple Choice"
                                : "Fill in the Blank",
                        questionText: currentQuestion,
                        choices:
                            currentChoices.length > 0
                                ? currentChoices
                                : undefined,
                        correctAnswer: "",
                        valid: true,
                        image: null,
                        selected: false,
                    });
                    currentChoices = [];
                }
                currentQuestion = line.replace(/^Q\d+\.\s*/, "").trim();
            } else if (line.match(/^[A-D]\./)) {
                currentChoices.push(line.replace(/^[A-D]\.\s*/, "").trim());
            } else if (line.startsWith("Answer:")) {
                const answerText = line.replace("Answer:", "").trim();
                const answerMatch = answerText.match(/^[A-D]\.\s*(.+)$/);
                if (currentQuestion) {
                    questions.push({
                        key:
                            Date.now().toString() +
                            Math.random().toString(36).substr(2, 9),
                        subject: currentSubject,
                        type:
                            currentChoices.length > 0
                                ? "Multiple Choice"
                                : "Fill in the Blank",
                        questionText: currentQuestion,
                        choices:
                            currentChoices.length > 0
                                ? currentChoices
                                : undefined,
                        correctAnswer: answerMatch
                            ? answerMatch[1].trim()
                            : answerText,
                        valid: true,
                        image: null,
                        selected: false,
                    });
                    currentQuestion = null;
                    currentChoices = [];
                }
            } else if (line.match(/^Image:\s*(.+)$/)) {
                // Note: Image is noted but not processed; requires separate upload
                continue;
            }
        }

        if (currentQuestion) {
            questions.push({
                key:
                    Date.now().toString() +
                    Math.random().toString(36).substr(2, 9),
                subject: currentSubject,
                type:
                    currentChoices.length > 0
                        ? "Multiple Choice"
                        : "Fill in the Blank",
                questionText: currentQuestion,
                choices: currentChoices.length > 0 ? currentChoices : undefined,
                correctAnswer: "",
                valid: true,
                image: null,
                selected: false,
            });
        }

        return questions;
    } catch (error) {
        throw new Error(`Failed to parse file: ${error.message}`);
    }
};

const QuestionManagement = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [questions, setQuestions] = useState(initialQuestions);
    const [archivedQuestions, setArchivedQuestions] = useState([]);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
    const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] =
        useState(false);
    const [isUploadModalVisible, setIsUploadModalVisible] = useState(false);
    const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [fileList, setFileList] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [form] = Form.useForm();
    const [questionType, setQuestionType] = useState("Multiple Choice");
    const [choices, setChoices] = useState([""]);
    const [searchText, setSearchText] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("All");
    const [typeFilter, setTypeFilter] = useState("All");
    const [imageFile, setImageFile] = useState(null);
    const [isAddingToCategory, setIsAddingToCategory] = useState(false);
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    // Generate unique key
    const generateUniqueKey = () =>
        Date.now().toString() + Math.random().toString(36).substr(2, 9);

    // Handle modal visibility
    const showAddModal = () => {
        setIsAddingToCategory(false);
        setIsAddModalVisible(true);
        setChoices([""]);
        form.resetFields();
        setImageFile(null);
    };

    const showAddModalForCategory = (subject) => {
        setIsAddingToCategory(true);
        setIsAddModalVisible(true);
        setChoices([""]);
        form.resetFields();
        form.setFieldsValue({ subject });
        setImageFile(null);
    };

    const showEditModal = (question) => {
        setEditingQuestion(question);
        setIsEditModalVisible(true);
        setQuestionType(question.type);
        setChoices(question.choices || [""]);
        setImageFile(question.image);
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

    const showUploadModal = () => {
        setIsUploadModalVisible(true);
        setFileList([]);
    };

    const showCategoryModal = (subject) => {
        setSelectedSubject(subject);
        setIsCategoryModalVisible(true);
    };

    const handleAddCancel = () => {
        setIsAddModalVisible(false);
        form.resetFields();
        setChoices([""]);
        setImageFile(null);
        setIsAddingToCategory(false);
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

    const handleUploadCancel = () => {
        setIsUploadModalVisible(false);
        setFileList([]);
        setUploading(false);
    };

    const handleCategoryCancel = () => {
        setIsCategoryModalVisible(false);
        setSelectedSubject(null);
    };

    // Handle form submission
    const handleAddConfirm = (values) => {
        const newQuestion = {
            key: generateUniqueKey(),
            ...values,
            choices: questionType === "Multiple Choice" ? choices : undefined,
            valid: true,
            image: imageFile,
            selected: false,
        };
        setQuestions([...questions, newQuestion]);
        setIsAddModalVisible(false);
        form.resetFields();
        setChoices([""]);
        setImageFile(null);
        setIsAddingToCategory(false);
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
                      image: imageFile,
                  }
                : q
        );
        setQuestions(updatedQuestions);
        setIsEditModalVisible(false);
        setEditingQuestion(null);
        form.resetFields();
        setChoices([""]);
        setImageFile(null);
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

    // Handle image upload
    const handleImageUpload = ({ file }) => {
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
            message.error("Please upload an image file (JPEG, PNG, etc.)");
            return;
        }
        setImageFile(file);
    };

    // Handle download template
    const handleDownloadTemplate = () => {
        const link = document.createElement("a");
        link.href = "/question_template.docx";
        link.download = "question_template.docx";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Handle upload
    const handleUpload = async ({ file, fileList }) => {
        // Validate file type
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
            // Check for empty file
            if (!file.size) {
                message.error("Uploaded file is empty.", 3);
                setFileList([]);
                setUploading(false);
                return;
            }

            // Parse the file content
            const parsedQuestions = await parseDocumentContent(
                file,
                fileExtension
            );

            if (parsedQuestions.length === 0) {
                message.error("No valid questions found in the file.", 3);
                setFileList([]);
                setUploading(false);
                return;
            }

            // Add parsed questions to state
            setQuestions([...questions, ...parsedQuestions]);
            message.success(
                `Successfully uploaded ${parsedQuestions.length} question(s) from ${file.name}!`,
                3
            );
            setFileList([]);
            setUploading(false);
            setIsUploadModalVisible(false);
        } catch (error) {
            message.error(error.message, 3);
            setFileList([]);
            setUploading(false);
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
                        icon={<FontAwesomeIcon icon={faList} />}
                        onClick={() => showCategoryModal(record.subject)}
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

    const categoryColumns = [
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Space>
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
            width: 100,
        },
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
                <Select
                    placeholder="Select subject"
                    disabled={isAddingToCategory}
                >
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
                        form.setFieldsValue({ correctAnswer: undefined });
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
                                <Button
                                    type="primary"
                                    icon={<UploadOutlined />}
                                    onClick={showUploadModal}
                                    className="upload-button"
                                >
                                    Upload
                                </Button>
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
                            title="Upload Questions"
                            open={isUploadModalVisible}
                            onCancel={handleUploadCancel}
                            footer={[
                                <Button
                                    key="close"
                                    onClick={handleUploadCancel}
                                >
                                    Close
                                </Button>,
                            ]}
                            width={800}
                            className="upload-modal"
                        >
                            <div className="upload-instructions">
                                <Title level={5}>Instructions</Title>
                                <Text>
                                    Upload a file containing questions in the
                                    specified format. Supported formats:
                                </Text>
                                <ul className="supported-formats">
                                    <li>.docx (Microsoft Word)</li>
                                    <li>.pdf (Portable Document Format)</li>
                                </ul>
                                <Text>
                                    Please ensure the file follows the provided
                                    template structure. Download the template
                                    below:
                                </Text>
                                <Button
                                    type="primary"
                                    onClick={handleDownloadTemplate}
                                    style={{ marginTop: 8, marginBottom: 16 }}
                                    className="download-template-button"
                                >
                                    DOWNLOAD QUESTION TEMPLATE
                                </Button>
                                <Upload.Dragger
                                    accept=".docx,.pdf"
                                    beforeUpload={() => false}
                                    fileList={fileList}
                                    onChange={handleUpload}
                                    disabled={uploading}
                                    className="upload-dragger"
                                    style={{
                                        width: "100%",
                                        maxWidth: "700px",
                                        margin: "0 auto",
                                    }}
                                >
                                    <p className="ant-upload-drag-icon">
                                        <UploadOutlined />
                                    </p>
                                    <p className="ant-upload-text">
                                        Click or drag file to this area to
                                        upload
                                    </p>
                                    <p className="ant-upload-hint">
                                        Support for .docx and .pdf files only.
                                    </p>
                                </Upload.Dragger>
                            </div>
                        </Modal>
                        <Modal
                            title={`Questions for ${selectedSubject}`}
                            open={isCategoryModalVisible}
                            onCancel={handleCategoryCancel}
                            footer={null}
                            width={800}
                        >
                            <Space style={{ marginBottom: 16 }}>
                                <Button
                                    type="primary"
                                    onClick={() =>
                                        showAddModalForCategory(selectedSubject)
                                    }
                                >
                                    Add Question to {selectedSubject}
                                </Button>
                            </Space>
                            <Table
                                columns={categoryColumns}
                                dataSource={questions.filter(
                                    (q) => q.subject === selectedSubject
                                )}
                                pagination={{ pageSize: 10 }}
                                size="small"
                            />
                        </Modal>
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
};

export default QuestionManagement;
