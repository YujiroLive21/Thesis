import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Space, Typography, message } from 'antd';
import '../../sass/loginForm.scss';

const { Title, Text } = Typography;

const LoginForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    gmail: '',
  });

  useEffect(() => {
    console.log('LoginForm component mounted');
    console.log('Form data:', formData);
  }, [formData]);

  const handleFormChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    const { fullName, gmail } = formData;
    if (!fullName.trim()) {
      message.error('Full Name is required');
      return;
    }
    if (!gmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      message.error('Please enter a valid Gmail address');
      return;
    }
    console.log('Login submitted:', formData);
    message.success('Login submitted successfully');
  };

  return (
    <div className="login-form-container">
      <div className="header-container">
        <img src="/logo.svg" alt="FSUU Logo" className="logo" />
        <Title level={1} className="centered-title">FATHER SATURNINO URIOS UNIVERSITY</Title>
      </div>
      <Card title="Entrance Exam Login" className="form-card">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div className="form-item">
            <Text>Full Name (Please provide your complete legal name as per official records)</Text>
            <Input
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={(e) => handleFormChange('fullName', e.target.value)}
              size="large"
            />
          </div>
          <div className="form-item">
            <Text>Gmail Address (Please enter your active Gmail address)</Text>
            <Input
              placeholder="Enter your Gmail address"
              value={formData.gmail}
              onChange={(e) => handleFormChange('gmail', e.target.value)}
              size="large"
            />
          </div>
          <Button type="primary" onClick={handleSubmit} className="submit-button" style={{ margin: '0 auto', display: 'block' }}>
            Submit
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default LoginForm;