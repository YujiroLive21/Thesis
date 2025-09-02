import React, { useState } from "react";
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
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import PickersDay from "@mui/x-date-pickers/PickersDay";
import moment from "moment";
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

    const handleTimeSelect = (e) => {
        const time = e.target.value;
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

    const customDayRenderer = (props) => {
        const { day, ...other } = props;
        const dateStr = day.format("YYYY-MM-DD");
        const dateInfo = availableDates.find(
            (item) => moment(item.date).format("YYYY-MM-DD") === dateStr
        );
        let className = "";
        if (dateInfo) {
            className = dateInfo.available ? "available" : "unavailable";
        }
        return <PickersDay {...other} day={day} className={className} />;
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
                            style={{ width: "100%", height: "auto" }}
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
                        <div className="custom-calendar">
                            <LocalizationProvider dateAdapter={AdapterMoment}>
                                <DateCalendar
                                    defaultValue={moment("2025-08-02")}
                                    minDate={moment("2025-08-01")}
                                    maxDate={moment("2025-08-31")}
                                    onChange={(newValue) =>
                                        handleDateSelect(newValue.toDate())
                                    }
                                    slots={{ day: customDayRenderer }}
                                />
                            </LocalizationProvider>
                        </div>
                        <div className="availability-legend">
                            <Text>
                                <span className="legend-indicator available"></span>{" "}
                                Available - green (clickable)
                            </Text>
                            <Text>
                                <span className="legend-indicator unavailable"></span>{" "}
                                Slot Full - Red (not clickable)
                            </Text>
                        </div>
                        {formData.selectedDate && formData.selectedTime && (
                            <div className="selected-datetime">
                                <Text strong>
                                    Selected Exam Date and Time:{" "}
                                    {moment(formData.selectedDate).format(
                                        "MMM D, YYYY"
                                    )}{" "}
                                    - {formData.selectedTime}
                                </Text>
                            </div>
                        )}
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
                        {timeSlots.map((slot) => (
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
                    onClick={handleSubmit}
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
        </div>
    );
};
export default ApplicationForm;
