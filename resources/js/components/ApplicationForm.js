import React, { useState, useEffect } from "react";
import { Button, Input, Select, message, Typography } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import moment from "moment";
import "../css/applicationForm.scss"; // Adjusted path assuming SCSS is in resources/css/

const { Title } = Typography;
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

    const courses = [
        "Accountancy",
        "Arts and Sciences",
        "Business Administration",
        "Criminal Justice Education",
        "Computer Studies",
        "Engineering and Technology",
        "Nursing",
        "Teacher Education",
        "Information Technology and Systems Management",
    ];

    const availableDates = [
        { date: moment("2025-08-02").toDate(), available: true },
        { date: moment("2025-08-03").toDate(), available: true },
        { date: moment("2025-08-04").toDate(), available: false },
        { date: moment("2025-08-05").toDate(), available: false },
        { date: moment("2025-08-06").toDate(), available: false },
    ];

    const timeSlots = [
        { time: "9:00 AM - 12:00 PM", available: true },
        { time: "1:00 PM - 3:00 PM", available: false },
    ];

    // Initialize Materialize CSS datepicker
    useEffect(() => {
        const datepickers = document.querySelectorAll(".datepicker");
        window.M.Datepicker.init(datepickers, {
            format: "yyyy-mm-dd",
            minDate: moment("2025-08-01").toDate(),
            maxDate: moment("2025-08-31").toDate(),
            onSelect: handleDateSelect,
            disableDayFn: (date) => {
                const dateStr = moment(date).format("YYYY-MM-DD");
                const dateInfo = availableDates.find(
                    (item) => moment(item.date).format("YYYY-MM-DD") === dateStr
                );
                return dateInfo && !dateInfo.available;
            },
        });
    }, []);

    const handleFormChange = (key, value) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const handleDateSelect = (date) => {
        const dateStr = moment(date).format("YYYY-MM-DD");
        const dateInfo = availableDates.find(
            (item) => moment(item.date).format("YYYY-MM-DD") === dateStr
        );
        if (!dateInfo || !dateInfo.available) {
            message.error("This date is fully booked");
            return;
        }
        setModalDate(dateStr);
        setFormData((prev) => ({ ...prev, selectedDate: dateStr }));
        setIsModalOpen(true);
    };

    const handleTimeSelect = (time) => {
        const slot = timeSlots.find((s) => s.time === time);
        if (!slot || !slot.available) {
            message.error("This time slot is full");
            return;
        }
        setFormData((prev) => ({ ...prev, selectedTime: time }));
        message.success("Time slot selected successfully");
    };

    const handleSubmit = () => {
        const { fullName, gmail, courses, selectedDate, selectedTime } =
            formData;
        if (!fullName.trim()) {
            message.error("Full Name is required");
            return;
        }
        if (!gmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            message.error("Please enter a valid Gmail address");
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
        console.log("Form submitted:", formData);
        message.success("Application submitted successfully");
        setIsModalOpen(false);
    };

    return (
        <div className="application-form-container">
            <div className="header-container">
                <img src="/logo.svg" alt="FSUU Logo" className="logo" />
                <Title level={1} className="centered-title">
                    FATHER SATURNINO URIOS UNIVERSITY
                </Title>
            </div>
            <div className="form-card">
                <div className="card-header">Application Form</div>
                <div className="form-content">
                    <div className="form-item">
                        <label className="form-label">FULL NAME</label>
                        <Input
                            placeholder="ENTER YOUR FULL NAME"
                            value={formData.fullName}
                            onChange={(e) =>
                                handleFormChange("fullName", e.target.value)
                            }
                            className="form-input"
                        />
                    </div>
                    <div className="form-item">
                        <label className="form-label">GMAIL ADDRESS</label>
                        <Input
                            placeholder="ENTER YOUR GMAIL ADDRESS"
                            value={formData.gmail}
                            onChange={(e) =>
                                handleFormChange("gmail", e.target.value)
                            }
                            className="form-input"
                        />
                    </div>
                    <div className="form-item">
                        <label className="form-label">TOP 3 COURSES</label>
                        <Select
                            mode="multiple"
                            placeholder="Select up to 3 courses"
                            value={formData.courses}
                            onChange={(value) =>
                                handleFormChange("courses", value)
                            }
                            maxTagCount={3}
                            className="form-select"
                            dropdownStyle={{ minWidth: "300px" }}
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
                        <label className="form-label">
                            PREFERRED EXAM DATE
                        </label>
                        <input
                            type="text"
                            className="form-input datepicker"
                            placeholder="Select your preferred examination date"
                        />
                        <div className="availability-legend">
                            <span className="legend-item">
                                <span className="legend-indicator available"></span>
                                Available - Green
                            </span>
                            <span className="legend-item">
                                <span className="legend-indicator unavailable"></span>
                                Slot Full - Red
                            </span>
                        </div>
                    </div>
                    <Button className="submit-button" onClick={handleSubmit}>
                        SUBMIT
                    </Button>
                </div>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            Available Time Slots for{" "}
                            {modalDate
                                ? moment(modalDate).format("MMM D, YYYY")
                                : ""}
                        </div>
                        <div className="modal-body">
                            {timeSlots.map((slot) => (
                                <div
                                    key={slot.time}
                                    className={`time-slot ${
                                        slot.available
                                            ? "available"
                                            : "unavailable"
                                    }`}
                                    onClick={() =>
                                        slot.available &&
                                        handleTimeSelect(slot.time)
                                    }
                                >
                                    {slot.time}{" "}
                                    {slot.available ? "" : "(Full Slot)"}
                                </div>
                            ))}
                        </div>
                        <Button className="modal-button" onClick={handleSubmit}>
                            Confirm Appointment
                        </Button>
                        <Button
                            className="modal-close-button"
                            onClick={() => setIsModalOpen(false)}
                        >
                            Close
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApplicationForm;
