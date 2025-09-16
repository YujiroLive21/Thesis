import React, { useState, useEffect } from "react";
import {
    Card,
    Input,
    Select,
    Button,
    Space,
    Typography,
    Modal,
    Radio,
    message,
} from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import moment from "moment";
import Calendar from "react-calendar";
import api from "./axiosInstance";
import "../../sass/applicationForm.scss";

const { Title, Text } = Typography;
const { Option } = Select;

const ApplicationForm = () => {
    const [formData, setFormData] = useState({
        fullName: "",
        gmail: "",
        courses: [],
        selectedDate: null,
        selectedTime: null,
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalDate, setModalDate] = useState(null);
    const [proctors, setProctors] = useState([]);
    const [examLink, setExamLink] = useState(null);
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

    const courses = [
        "Accountancy",
        "Arts and Sciences",
        "Business Administration",
        "Criminal Justice Education",
        "Computer Studies",
        "Engineering and Technology",
        "Nursing",
        "Teacher Education",
    ];

    useEffect(() => {
        const fetchProctors = async () => {
            try {
                const response = await api.get(
                    "/api/admin/proctors/public-schedules"
                );
                setProctors(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                const errorMessage =
                    error.response?.data?.error ||
                    error.response?.data?.message ||
                    error.message;
                message.error(
                    `Failed to fetch proctor schedules: ${errorMessage}`
                );
                setProctors([]);
            }
        };
        fetchProctors();
    }, []);

    const getAvailableTimeSlots = (dateStr) => {
        const timeSlots = ["9:00 AM - 12:00 PM", "1:00 PM - 3:00 PM"];
        return timeSlots.map((time) => {
            const proctorsForSlot = proctors.filter(
                (p) => p.assignedDate === dateStr && p.timeSlot === time
            );
            const isAvailable = proctorsForSlot.some(
                (p) => p.examineeCount < p.maxExaminees
            );
            return { time, available: isAvailable };
        });
    };

    const handleFormChange = (key, value) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const handleDateSelect = (date) => {
        const dateStr = moment(date).format("YYYY-MM-DD");
        const timeSlots = getAvailableTimeSlots(dateStr);
        if (!timeSlots.some((slot) => slot.available)) {
            message.error("This date is fully booked");
            return;
        }
        setModalDate(dateStr);
        setFormData((prev) => ({
            ...prev,
            selectedDate: dateStr,
            selectedTime: null,
        }));
        setIsModalOpen(true);
    };

    const handleTimeSelect = (e) => {
        const time = e.target.value;
        const slot = getAvailableTimeSlots(formData.selectedDate).find(
            (s) => s.time === time
        );
        if (!slot || !slot.available) {
            message.error("This time slot is full");
            return;
        }
        setFormData((prev) => ({ ...prev, selectedTime: time }));
        message.success("Time slot selected successfully");
    };

    const handleConfirmAppointment = () => {
        if (!formData.selectedTime) {
            message.error("Please select a time slot");
            return;
        }
        setIsModalOpen(false);
        message.success(
            "Appointment confirmed. Please click Submit to complete your application."
        );
    };

    const handleSubmit = async () => {
        const { fullName, gmail, courses, selectedDate, selectedTime } =
            formData;
        if (!fullName.trim()) {
            message.error("Full Name is required");
            return;
        }
        if (!gmail.match(/^[^\s@]+@gmail\.com$/)) {
            message.error(
                "Please enter a valid Gmail address (e.g., user@gmail.com)"
            );
            return;
        }
        if (courses.length === 0) {
            message.error("Please select at least one course");
            return;
        }
        if (!selectedDate || !selectedTime) {
            message.error("Please select a date and time");
            return;
        }

        try {
            const response = await api.post(
                "/api/admin/proctors/apply-examinee",
                {
                    name: fullName,
                    email: gmail,
                    courses,
                    exam_date: selectedDate,
                    exam_time: selectedTime,
                }
            );
            setExamLink(response.data.examinee.examLink);
            setIsLinkModalOpen(true);
            message.success(
                "Application submitted successfully. Check your Gmail inbox (or spam folder) for the exam link."
            );
            setFormData({
                fullName: "",
                gmail: "",
                courses: [],
                selectedDate: null,
                selectedTime: null,
            });
        } catch (error) {
            const errorMessage = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join(", ")
                : error.response?.data?.message || error.message;
            message.error(`Failed to submit application: ${errorMessage}`);
            if (errorMessage.includes("Failed to send exam link email")) {
                message.info(
                    "Please check your Gmail address or contact support at noreply@fsuu.edu."
                );
            }
        }
    };

    const tileClassName = ({ date, view }) => {
        if (view === "month") {
            const dateStr = moment(date).format("YYYY-MM-DD");
            const timeSlots = getAvailableTimeSlots(dateStr);
            return timeSlots.some((slot) => slot.available)
                ? "available"
                : "unavailable";
        }
        return null;
    };

    return (
        <div className="application-form-container">
            <div className="header-container">
                <img src="/logo.svg" alt="FSUU Logo" className="logo" />
                <Title level={1} className="centered-title">
                    FATHER SATURNINO URIOS UNIVERSITY
                </Title>
            </div>
            <Card title="Application Form" className="form-card">
                <Space
                    direction="vertical"
                    size="middle"
                    style={{ width: "100%" }}
                >
                    <div className="form-item">
                        <Text>
                            Full Name (Please provide your complete legal name
                            as per official records)
                        </Text>
                        <Input
                            placeholder="Enter your full name"
                            value={formData.fullName}
                            onChange={(e) =>
                                handleFormChange("fullName", e.target.value)
                            }
                            size="large"
                        />
                    </div>
                    <div className="form-item">
                        <Text>
                            Gmail Address (Please enter your active Gmail
                            address for official correspondence)
                        </Text>
                        <Input
                            placeholder="Enter your Gmail address"
                            value={formData.gmail}
                            onChange={(e) =>
                                handleFormChange("gmail", e.target.value)
                            }
                            size="large"
                        />
                    </div>
                    <div className="form-item">
                        <Text>
                            Top 3 Courses (Select up to three preferred courses
                            of study)
                        </Text>
                        <Select
                            mode="multiple"
                            placeholder="Select up to 3 courses"
                            value={formData.courses}
                            onChange={(value) =>
                                handleFormChange("courses", value)
                            }
                            maxTagCount={3}
                            style={{ width: "100%" }}
                            size="large"
                        >
                            {courses.map((course) => (
                                <Option
                                    key={course}
                                    value={course}
                                    disabled={
                                        formData.courses.length >= 3 &&
                                        !formData.courses.includes(course)
                                    }
                                >
                                    {course}
                                </Option>
                            ))}
                        </Select>
                    </div>
                    <div className="form-item">
                        <Text>
                            Preferred Exam Date (Select your preferred
                            examination date)
                        </Text>
                        <Calendar
                            onClickDay={handleDateSelect}
                            tileClassName={tileClassName}
                            defaultValue={moment("2025-08-01").toDate()}
                            minDate={moment("2025-08-01").toDate()}
                            maxDate={moment("2025-08-31").toDate()}
                            className="custom-calendar"
                        />
                        <div className="availability-legend">
                            <Text>
                                <span className="legend-indicator available"></span>{" "}
                                Available - Green (clickable)
                            </Text>
                            <Text>
                                <span className="legend-indicator unavailable"></span>{" "}
                                Slot Full - Red (not clickable)
                            </Text>
                        </div>
                    </div>
                    <Button
                        type="primary"
                        onClick={handleSubmit}
                        className="submit-button"
                        style={{ margin: "0 auto", display: "block" }}
                    >
                        Submit
                    </Button>
                </Space>
            </Card>
            <Modal
                title={`Available Time Slots for ${
                    modalDate ? moment(modalDate).format("MMM D, YYYY") : ""
                }`}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
            >
                <Space
                    direction="vertical"
                    size="middle"
                    style={{ width: "100%" }}
                >
                    <Radio.Group
                        onChange={handleTimeSelect}
                        value={formData.selectedTime}
                    >
                        {getAvailableTimeSlots(modalDate).map((slot) => (
                            <Radio
                                key={slot.time}
                                value={slot.time}
                                disabled={!slot.available}
                                style={{
                                    display: "block",
                                    marginBottom: "10px",
                                    color: slot.available
                                        ? "#52c41a"
                                        : "#ff4d4f",
                                }}
                            >
                                {slot.time}{" "}
                                {slot.available ? "" : "(Full Slot)"}
                            </Radio>
                        ))}
                    </Radio.Group>
                </Space>
                <Button
                    type="primary"
                    onClick={handleConfirmAppointment}
                    style={{
                        marginTop: "20px",
                        marginLeft: "auto",
                        marginRight: "auto",
                        display: "block",
                    }}
                >
                    Confirm Appointment
                </Button>
            </Modal>
            <Modal
                title="Application Successful"
                open={isLinkModalOpen}
                onCancel={() => setIsLinkModalOpen(false)}
                footer={[
                    <Button
                        key="close"
                        onClick={() => setIsLinkModalOpen(false)}
                    >
                        Close
                    </Button>,
                ]}
            >
                <Text>
                    Your application has been submitted successfully. A one-time
                    exam link has been sent to your Gmail inbox (please check
                    your spam folder if not found). If you do not receive the
                    email, contact support at noreply@fsuu.edu.
                </Text>
                <a
                    href={examLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="exam-link"
                >
                    {examLink}
                </a>
            </Modal>
        </div>
    );
};

export default ApplicationForm;
