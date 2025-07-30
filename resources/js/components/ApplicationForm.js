import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, DatePicker, Modal, message, Space } from 'antd';
import { SendOutlined, DownOutlined } from '@ant-design/icons';
import moment from 'moment';
import '../../sass/applicationForm.scss';

const { Option } = Select;

const ApplicationForm = () => {
  const [form] = Form.useForm();
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    examSchedule: null,
    courses: [],
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    console.log('ApplicationForm component mounted');
    console.log('Form data:', formData);
  }, [formData]);

  // Real-time exam schedules (July 28–30, 2025)
  const availableSchedules = {
    '2025-07-28': [
      { time: '09:00', available: false }, // Full
      { time: '13:00', available: true },
      { time: '15:00', available: true },
    ],
    '2025-07-29': [
      { time: '09:00', available: false },
      { time: '13:00', available: false },
      { time: '15:00', available: false }, // Full
    ],
    '2025-07-30': [
      { time: '09:00', available: true },
      { time: '13:00', available: false },
      { time: '15:00', available: true },
    ],
  };

  const courseOptions = [
    'Accountancy',
    'Arts and Sciences',
    'Business Administration',
    'Criminal Justice Education',
    'Computer Studies',
    'Engineering and Technology',
    'Nursing',
    'Teacher Education',
  ];

  const checkFullname = async (rule, value) => {
    if (!value) {
      return Promise.reject(new Error('Fullname is required'));
    }
    if (!/^[a-zA-Z\s]+$/.test(value)) {
      return Promise.reject(new Error('Fullname must contain only letters and spaces'));
    }
    return Promise.resolve();
  };

  const handleDateSelect = (date) => {
    if (!date) return;
    const dateStr = date.format('YYYY-MM-DD');
    if (availableSchedules[dateStr]?.some((slot) => slot.available)) {
      setSelectedDate(dateStr);
      setIsModalOpen(true);
    } else {
      message.error('No available time slots for this date');
    }
  };

  const handleTimeSelect = (time) => {
    form.setFieldsValue({ examSchedule: moment(`${selectedDate} ${time}`, 'YYYY-MM-DD HH:mm') });
    setIsModalOpen(false);
  };

  const handleSubmit = (values) => {
    setFormData({
      fullname: values.fullname,
      email: values.email,
      examSchedule: values.examSchedule?.format('YYYY-MM-DD HH:mm'),
      courses: values.courses,
    });
    console.log('Form submitted:', values);
    message.success('Application submitted successfully');
    form.resetFields();
    setFormData({ fullname: '', email: '', examSchedule: null, courses: [] });
  };

  const dateRender = (current) => {
    const dateStr = current.format('YYYY-MM-DD');
    const isAvailable = availableSchedules[dateStr]?.some((slot) => slot.available);
    return (
      <div className={`ant-picker-cell-inner ${isAvailable ? 'available' : availableSchedules[dateStr] ? 'full' : ''}`}>
        {current.date()}
      </div>
    );
  };

  const customArrow = <DownOutlined style={{ color: '#001B60' }} />;

  return (
    <div className="application-form-container">
      <div className="logo-container">
        <img src="/images/logo.svg" alt="FSUU Logo" className="logo" />
      </div>
      <h1>FATHER SATURNINO URIOS UNIVERSITY</h1>
      <div className="form-wrapper">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={formData}
          className="application-form"
        >
          <Form.Item
            label="Fullname"
            name="fullname"
            rules={[{ validator: checkFullname }]}
          >
            <Input placeholder="Enter full name" />
          </Form.Item>
          <Form.Item
            label="Gmail"
            name="email"
            rules={[
              { required: true, message: 'Gmail is required' },
              { type: 'email', message: 'Please enter a valid email' },
              { pattern: /@gmail\.com$/, message: 'Email must be a Gmail address' },
            ]}
          >
            <Input placeholder="Enter Gmail address" />
          </Form.Item>
          <Form.Item
            label="Preferred Courses (Select up to 3)"
            name="courses"
            rules={[
              { required: true, message: 'Please select at least one course' },
              { type: 'array', max: 3, message: 'You can select up to 3 courses only' },
            ]}
          >
            <Select mode="multiple" placeholder="Select courses" allowClear>
              {courseOptions.map((course) => (
                <Option key={course} value={course}>
                  {course}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="Exam Schedule"
            name="examSchedule"
            rules={[{ required: true, message: 'Please select an exam schedule' }]}
            className="exam-schedule"
          >
            <DatePicker
              picker="date"
              open={true}
              dateRender={dateRender}
              onSelect={handleDateSelect}
              defaultValue={moment()}
              suffixIcon={customArrow}
              showTime={false}
              format="YYYY-MM-DD"
              className="exam-datepicker"
              allowClear={false}
            />
          </Form.Item>
          <div className="legend">
            <span className="available-text">Available</span>
            <span className="full-text">Slot Full</span>
          </div>
          <Form.Item className="submit-button-wrapper">
            <Button
              type="primary"
              htmlType="submit"
              icon={<SendOutlined />}
              className="submit-button"
            >
              Submit
            </Button>
          </Form.Item>
        </Form>
        <Modal
          title="Select Time"
          open={isModalOpen}
          onCancel={() => setIsModalOpen(false)}
          footer={null}
          className="time-modal"
        >
          <Space wrap>
            {selectedDate &&
              availableSchedules[selectedDate].map((slot) => (
                <Button
                  key={slot.time}
                  type={slot.available ? 'primary' : 'default'}
                  disabled={!slot.available}
                  onClick={() => slot.available && handleTimeSelect(slot.time)}
                  className={`time-button ${slot.available ? 'available' : 'full'}`}
                >
                  {slot.time}
                </Button>
              ))}
          </Space>
        </Modal>
      </div>
    </div>
  );
};

export default ApplicationForm;