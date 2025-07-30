import React, { useState, useEffect } from 'react';
import { Layout, Card, Button, Space, theme, Input, InputNumber, Switch, Upload, Typography, Avatar, Modal, Table, message } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, EditOutlined, CameraOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../Sidebar';
import '../../../sass/Admin/systemSettings.scss';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const SystemSettings = () => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    systemName: 'Examination System',
    senderEmail: 'Fsuu.urios.edu.ph',
    maxQuestionsPerSubject: { English: 20, Math: 30, Science: 25 },
    randomizeQuestions: true,
    randomizeChoices: true,
    lockFullscreen: false,
    preventTabSwitching: false,
    sessionTimeout: 30,
  });
  const [tempMaxQuestions, setTempMaxQuestions] = useState(formData.maxQuestionsPerSubject);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectMaxQuestions, setNewSubjectMaxQuestions] = useState(20);
  const [logo, setLogo] = useState(null);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  useEffect(() => {
    console.log('SystemSettings component mounted');
    console.log('Form data:', formData);
    console.log('Logo:', logo);
  }, [formData, logo]);

  const handleEdit = () => {
    setIsEditing(!isEditing);
    if (isEditing) {
      setTempMaxQuestions(formData.maxQuestionsPerSubject); // Reset temp state on cancel
    }
  };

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

  const handleSave = () => {
    console.log('Saving settings:', { ...formData, logo });
    // Placeholder for API call
    setIsEditing(false);
  };

  const handleModalOpen = () => {
    setTempMaxQuestions(formData.maxQuestionsPerSubject);
    setNewSubjectName('');
    setNewSubjectMaxQuestions(20);
    setIsModalOpen(true);
  };

  const handleModalSave = () => {
    setFormData({ ...formData, maxQuestionsPerSubject: tempMaxQuestions });
    setIsModalOpen(false);
  };

  const handleModalCancel = () => {
    setTempMaxQuestions(formData.maxQuestionsPerSubject);
    setNewSubjectName('');
    setNewSubjectMaxQuestions(20);
    setIsModalOpen(false);
  };

  const handleMaxQuestionsChange = (subject, value) => {
    setTempMaxQuestions({ ...tempMaxQuestions, [subject]: value });
  };

  const handleAddSubject = () => {
    if (!newSubjectName.trim()) {
      message.error('Subject name cannot be empty');
      return;
    }
    if (tempMaxQuestions[newSubjectName]) {
      message.error('Subject already exists');
      return;
    }
    if (!Number.isInteger(newSubjectMaxQuestions) || newSubjectMaxQuestions < 1) {
      message.error('Max questions must be a positive integer');
      return;
    }
    setTempMaxQuestions({ ...tempMaxQuestions, [newSubjectName]: newSubjectMaxQuestions });
    setNewSubjectName('');
    setNewSubjectMaxQuestions(20);
    message.success('Subject added successfully');
  };

  const columns = [
    {
      title: 'Subject',
      dataIndex: 'subject',
      key: 'subject',
    },
    {
      title: 'Max Questions',
      dataIndex: 'maxQuestions',
      key: 'maxQuestions',
      render: (value, record) => (
        <InputNumber
          min={1}
          value={value}
          onChange={(val) => handleMaxQuestionsChange(record.subject, val)}
          disabled={!isEditing}
          style={{ width: '100%' }}
        />
      ),
    },
  ];

  const maxQuestionsData = Object.entries(tempMaxQuestions).map(([subject, maxQuestions], index) => ({
    key: index,
    subject,
    maxQuestions,
  }));

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <Sidebar />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <div className="system-settings-container">
            <div className="header-container">
              <h1>System Settings</h1>
            </div>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Card title="System Configuration" className="settings-card">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div className="avatar-container">
                    <Upload
                      accept="image/*"
                      name="logo"
                      showUploadList={false}
                      beforeUpload={handleLogoUpload}
                      disabled={!isEditing}
                    >
                      <Avatar
                        size={100}
                        src={logo || 'https://via.placeholder.com/80'}
                        className="avatar"
                      />
                    </Upload>
                    {isEditing && (
                      <Button
                        icon={<CameraOutlined />}
                        className="save-logo-button"
                        onClick={handleSave}
                      >
                        Save Logo
                      </Button>
                    )}
                  </div>
                  <div className="form-item">
                    <Text>System Name</Text>
                    <Input
                      value={formData.systemName}
                      onChange={(e) => handleFormChange('systemName', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-item">
                    <Text>Sender Email</Text>
                    <Input
                      value={formData.senderEmail}
                      onChange={(e) => handleFormChange('senderEmail', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-item">
                    <Text>Max Questions per Subject</Text>
                    <Button
                      onClick={handleModalOpen}
                      disabled={!isEditing}
                      style={{ width: '100%' }}
                    >
                      Configure Subjects
                    </Button>
                  </div>
                  <div className="form-item">
                    <Text>Randomize Question Order</Text>
                    <Switch
                      checked={formData.randomizeQuestions}
                      onChange={(checked) => handleFormChange('randomizeQuestions', checked)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-item">
                    <Text>Randomize Choices</Text>
                    <Switch
                      checked={formData.randomizeChoices}
                      onChange={(checked) => handleFormChange('randomizeChoices', checked)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-item">
                    <Text>Lock Fullscreen Mode Required</Text>
                    <Switch
                      checked={formData.lockFullscreen}
                      onChange={(checked) => handleFormChange('lockFullscreen', checked)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-item">
                    <Text>Prevent Tab Switching</Text>
                    <Switch
                      checked={formData.preventTabSwitching}
                      onChange={(checked) => handleFormChange('preventTabSwitching', checked)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-item">
                    <Text>Session Timeout Duration (In Minutes)</Text>
                    <InputNumber
                      min={1}
                      value={formData.sessionTimeout}
                      onChange={(value) => handleFormChange('sessionTimeout', value)}
                      disabled={!isEditing}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <Space direction="horizontal" size="middle">
                    <Button
                      icon={<EditOutlined />}
                      onClick={handleEdit}
                      className="edit-button"
                    >
                      {isEditing ? 'Cancel' : 'Edit'}
                    </Button>
                    {isEditing && (
                      <Button
                        icon={<CameraOutlined />}
                        onClick={handleSave}
                        className="save-button"
                      >
                        Save
                      </Button>
                    )}
                  </Space>
                </Space>
              </Card>
            </Space>
            <Modal
              title="Configure Max Questions per Subject"
              open={isModalOpen}
              onOk={handleModalSave}
              onCancel={handleModalCancel}
              okText="Save"
              cancelText="Cancel"
              okButtonProps={{ className: 'modal-save-button' }}
              cancelButtonProps={{ className: 'modal-cancel-button' }}
            >
              <Table
                columns={columns}
                dataSource={maxQuestionsData}
                pagination={false}
                rowKey="key"
              />
              {isEditing && (
                <Space direction="vertical" size="middle" style={{ marginTop: 16, width: '100%' }}>
                  <Text>Add New Subject</Text>
                  <Space direction="horizontal" size="middle" style={{ width: '100%' }}>
                    <Input
                      placeholder="Subject Name"
                      value={newSubjectName}
                      onChange={(e) => setNewSubjectName(e.target.value)}
                      style={{ flex: 1 }}
                    />
                    <InputNumber
                      min={1}
                      value={newSubjectMaxQuestions}
                      onChange={(value) => setNewSubjectMaxQuestions(value)}
                      style={{ width: 100 }}
                    />
                    <Button
                      type="primary"
                      onClick={handleAddSubject}
                      className="add-subject-button"
                    >
                      Add Subject
                    </Button>
                  </Space>
                </Space>
              )}
            </Modal>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default SystemSettings;