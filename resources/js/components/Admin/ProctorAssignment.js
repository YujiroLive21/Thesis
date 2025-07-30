import { useState } from 'react';
import { Button, Layout, theme, Card, Table, Typography, Modal, Space, Checkbox, Input, Select, DatePicker, Form } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, SearchOutlined } from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEdit, faTrash, faUndo } from '@fortawesome/free-solid-svg-icons';
import Sidebar from '../Sidebar';
import moment from 'moment';
import '../../../sass/Admin/proctorAssignment.scss';

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
const { Option } = Select;

// Static examinee mapping by date and time slot
const examineeMapping = {
  '2025-07-18': {
    '9:00 AM - 12:00 PM': Array.from({ length: 15 }, (_, i) => `Examinee ${i + 1}`),
    '1:00 PM - 3:00 PM': Array.from({ length: 15 }, (_, i) => `Examinee ${i + 16}`),
  },
  '2025-07-19': {
    '9:00 AM - 12:00 PM': Array.from({ length: 15 }, (_, i) => `Examinee ${i + 31}`),
    '1:00 PM - 3:00 PM': Array.from({ length: 15 }, (_, i) => `Examinee ${i + 46}`),
  },
  '2025-07-20': {
    '9:00 AM - 12:00 PM': Array.from({ length: 20 }, (_, i) => `Examinee ${i + 61}`),
    '1:00 PM - 3:00 PM': Array.from({ length: 20 }, (_, i) => `Examinee ${i + 81}`),
  },
  '2025-07-21': {
    '9:00 AM - 12:00 PM': Array.from({ length: 20 }, (_, i) => `Examinee ${i + 101}`),
    '1:00 PM - 3:00 PM': Array.from({ length: 20 }, (_, i) => `Examinee ${i + 121}`),
  },
};

// Fake data with auto-generated examinee lists and dynamic status
const initialAssignments = [
  {
    key: '1',
    name: 'Alice Brown',
    email: 'alice@example.com',
    assignedDate: '2025-07-18',
    timeSlot: '9:00 AM - 12:00 PM',
    examineeList: examineeMapping['2025-07-18']['9:00 AM - 12:00 PM'],
    status: 'Completed', // Past date/time
    selected: false,
  },
  {
    key: '2',
    name: 'Bob Wilson',
    email: 'bob@example.com',
    assignedDate: '2025-07-19',
    timeSlot: '1:00 PM - 3:00 PM',
    examineeList: examineeMapping['2025-07-19']['1:00 PM - 3:00 PM'],
    status: 'Completed', // Past date/time
    selected: false,
  },
  {
    key: '3',
    name: 'Carol Davis',
    email: 'carol@example.com',
    assignedDate: '2025-07-20',
    timeSlot: '9:00 AM - 12:00 PM',
    examineeList: examineeMapping['2025-07-20']['9:00 AM - 12:00 PM'],
    status: 'Completed', // Past date/time
    selected: false,
  },
  {
    key: '4',
    name: 'David Lee',
    email: 'david@example.com',
    assignedDate: '2025-07-21',
    timeSlot: '1:00 PM - 3:00 PM',
    examineeList: examineeMapping['2025-07-21']['1:00 PM - 3:00 PM'],
    status: 'Active', // Current or future date/time
    selected: false,
  },
];

const ProctorAssignment = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [assignments, setAssignments] = useState(initialAssignments);
  const [archivedAssignments, setArchivedAssignments] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [sortOption, setSortOption] = useState('');
  const [timeSlotFilter, setTimeSlotFilter] = useState('');
  const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
  const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [form] = Form.useForm();
  const [assignForm] = Form.useForm();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Current date/time for status check (July 21, 2025, 9:05 AM PST)
  const currentDateTime = moment('2025-07-21 09:05:00');

  // Helper to check if assignment is in the past
  const isPastAssignment = (date, timeSlot) => {
    const endHour = timeSlot.includes('12:00 PM') ? '12:00 PM' : '3:00 PM';
    const endTime = moment(`${date} ${endHour}`, 'YYYY-MM-DD h:mm A');
    return endTime.isBefore(currentDateTime);
  };

  // Custom date render for DatePicker
  const dateRender = (current) => {
    const formattedDate = current.format('YYYY-MM-DD');
    const counts = examineeMapping[formattedDate] || {};
    const isFull = counts['9:00 AM - 12:00 PM']?.length === 20 || counts['1:00 PM - 3:00 PM']?.length === 20;
    const isWeekend = current.day() === 0 || current.day() === 6; // Sunday (0) or Saturday (6)
    const className = isWeekend ? '' : isFull ? 'date-full' : 'date-available';
    return (
      <div className={`ant-picker-cell-inner ${className}`}>
        {current.date()}
      </div>
    );
  };

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value);
  };

  // Handle sort
  const handleSort = (value) => {
    setSortOption(value);
  };

  // Handle time slot filter
  const handleTimeSlotFilter = (value) => {
    setTimeSlotFilter(value);
  };

  // Filter and sort assignments
  const filteredAssignments = assignments
    .filter(
      a =>
        (a.name.toLowerCase().includes(searchText.toLowerCase()) ||
          a.email.toLowerCase().includes(searchText.toLowerCase())) &&
        (timeSlotFilter ? a.timeSlot === timeSlotFilter : true)
    )
    .sort((a, b) => {
      if (sortOption === 'name') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

  // Handle checkbox
  const handleCheckboxChange = (key, checked) => {
    const updatedAssignments = assignments.map(a =>
      a.key === key ? { ...a, selected: checked } : a
    );
    setAssignments(updatedAssignments);
  };

  const handleCheckAll = (checked) => {
    const updatedAssignments = assignments.map(a => ({ ...a, selected: checked }));
    setAssignments(updatedAssignments);
  };

  // Handle archive
  const handleArchive = (assignment) => {
    setAssignments(assignments.filter(a => a.key !== assignment.key));
    setArchivedAssignments([...archivedAssignments, { ...assignment, selected: false }]);
  };

  const handleArchiveAll = () => {
    const selectedAssignments = assignments.filter(a => a.selected);
    setAssignments(assignments.filter(a => !a.selected));
    setArchivedAssignments([...archivedAssignments, ...selectedAssignments.map(a => ({ ...a, selected: false }))]);
    setIsArchiveModalVisible(false);
  };

  // Handle restore
  const handleRestore = (assignment) => {
    const restoredAssignment = {
      ...assignment,
      status: isPastAssignment(assignment.assignedDate, assignment.timeSlot) ? 'Completed' : assignment.status,
      selected: false,
    };
    setArchivedAssignments(archivedAssignments.filter(a => a.key !== assignment.key));
    setAssignments([...assignments, restoredAssignment]);
  };

  // Handle view
  const handleView = (assignment) => {
    setSelectedAssignment(assignment);
    setIsViewModalVisible(true);
  };

  // Handle edit
  const handleEdit = (assignment) => {
    setSelectedAssignment(assignment);
    form.setFieldsValue({
      name: assignment.name,
      email: assignment.email,
      assignedDate: moment(assignment.assignedDate),
      timeSlot: assignment.timeSlot,
      status: assignment.status,
    });
    setIsEditModalVisible(true);
  };

  // Handle edit form submission
  const handleEditSubmit = (values) => {
    const updatedAssignments = assignments.map(a =>
      a.key === selectedAssignment.key
        ? {
            ...a,
            name: values.name,
            email: values.email,
            assignedDate: values.assignedDate.format('YYYY-MM-DD'),
            timeSlot: values.timeSlot,
            examineeList: examineeMapping[values.assignedDate.format('YYYY-MM-DD')]?.[values.timeSlot] || [],
            status: isPastAssignment(values.assignedDate.format('YYYY-MM-DD'), values.timeSlot)
              ? 'Completed'
              : values.status,
          }
        : a
    );
    setAssignments(updatedAssignments);
    setIsEditModalVisible(false);
    form.resetFields();
  };

  // Handle assign proctor
  const handleAssignProctor = () => {
    assignForm.resetFields();
    setIsEditModalVisible(true);
    setSelectedAssignment(null);
  };

  // Handle assign form submission
  const handleAssignSubmit = (values) => {
    const newAssignment = {
      key: (assignments.length + 1).toString(),
      name: values.name,
      email: values.email,
      assignedDate: values.assignedDate.format('YYYY-MM-DD'),
      timeSlot: values.timeSlot,
      examineeList: examineeMapping[values.assignedDate.format('YYYY-MM-DD')]?.[values.timeSlot] || [],
      status: isPastAssignment(values.assignedDate.format('YYYY-MM-DD'), values.timeSlot)
        ? 'Completed'
        : values.status,
      selected: false,
    };
    setAssignments([...assignments, newAssignment]);
    setIsEditModalVisible(false);
    assignForm.resetFields();
  };

  // Check if any assignments are selected
  const hasSelected = assignments.some(a => a.selected);

  // Table columns
  const columns = [
    {
      title: <Checkbox onChange={(e) => handleCheckAll(e.target.checked)} />,
      key: 'select',
      render: (_, record) => (
        <Checkbox
          checked={record.selected}
          onChange={(e) => handleCheckboxChange(record.key, e.target.checked)}
        />
      ),
      width: 50,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<FontAwesomeIcon icon={faEye} />}
            onClick={() => handleView(record)}
          />
          <Button
            type="link"
            icon={<FontAwesomeIcon icon={faEdit} />}
            onClick={() => handleEdit(record)}
          />
          <Button
            type="link"
            icon={<FontAwesomeIcon icon={faTrash} />}
            onClick={() => handleArchive(record)}
          />
        </Space>
      ),
      width: 120,
    },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Assigned Date', dataIndex: 'assignedDate', key: 'assignedDate' },
    { title: 'Time Slot', dataIndex: 'timeSlot', key: 'timeSlot' },
    {
      title: 'Number of Examinees',
      dataIndex: 'examineeList',
      key: 'examineeList',
      render: list => list.length,
    },
    { title: 'Status', dataIndex: 'status', key: 'status' },
  ];

  // Archive table columns
  const archiveColumns = [
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button
          type="link"
          icon={<FontAwesomeIcon icon={faUndo} />}
          onClick={() => handleRestore(record)}
        />
      ),
      width: 100,
    },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Assigned Date', dataIndex: 'assignedDate', key: 'assignedDate' },
    { title: 'Time Slot', dataIndex: 'timeSlot', key: 'timeSlot' },
    {
      title: 'Number of Examinees',
      dataIndex: 'examineeList',
      key: 'examineeList',
      render: list => list.length,
    },
    { title: 'Status', dataIndex: 'status', key: 'status' },
  ];

  // Component for examinee count display in modal
  const ExamineeCountDisplay = ({ formInstance }) => {
    const assignedDate = Form.useWatch('assignedDate', formInstance);
    const timeSlot = Form.useWatch('timeSlot', formInstance);
    if (assignedDate && timeSlot) {
      const formattedDate = assignedDate.format('YYYY-MM-DD');
      const count = examineeMapping[formattedDate]?.[timeSlot]?.length || 0;
      return (
        <div className={count === 20 ? 'examinee-count-full' : 'examinee-count-available'}>
          Number of Examinees: {count} {count === 20 ? '(Full)' : '(Available)'}
        </div>
      );
    }
    return null;
  };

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
          <h3>Proctor Assignment</h3>
          <Card variant="outlined">
            <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
              <Space>
                <Input
                  prefix={<SearchOutlined />}
                  placeholder="Search by name or email"
                  value={searchText}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 200 }}
                />
                <Select
                  placeholder="Sort by"
                  style={{ width: 200 }}
                  onChange={handleSort}
                  allowClear
                >
                  <Option value="name">A-Z (Name)</Option>
                </Select>
                <Select
                  placeholder="Filter by Time Slot"
                  style={{ width: 200 }}
                  onChange={handleTimeSlotFilter}
                  allowClear
                >
                  <Option value="9:00 AM - 12:00 PM">9:00 AM - 12:00 PM</Option>
                  <Option value="1:00 PM - 3:00 PM">1:00 PM - 3:00 PM</Option>
                </Select>
                {hasSelected && (
                  <Button
                    type="link"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => setIsArchiveModalVisible(true)}
                    className="archive-all-button"
                  />
                )}
              </Space>
              <Space>
                <Button
                  type="primary"
                  onClick={handleAssignProctor}
                  className="assign-button"
                >
                  Assign Proctor
                </Button>
                <Button
                  type="primary"
                  onClick={() => setIsArchiveViewModalVisible(true)}
                  className="archive-button"
                >
                  Archive View
                </Button>
              </Space>
            </Space>
            <Table
              columns={columns}
              dataSource={filteredAssignments}
              pagination={{ pageSize: 10 }}
              size="small"
            />
            <Modal
              title="Confirm Archive"
              open={isArchiveModalVisible}
              onOk={handleArchiveAll}
              onCancel={() => setIsArchiveModalVisible(false)}
              okText="Yes"
              cancelText="No"
            >
              <p>Are you sure you want to archive all selected assignments?</p>
            </Modal>
            <Modal
              title="Archived Proctor Assignments"
              open={isArchiveViewModalVisible}
              onCancel={() => setIsArchiveViewModalVisible(false)}
              footer={[
                <Button key="close" onClick={() => setIsArchiveViewModalVisible(false)}>
                  Close
                </Button>,
              ]}
              width={800}
            >
              <Table
                columns={archiveColumns}
                dataSource={archivedAssignments}
                pagination={{ pageSize: 10 }}
                size="small"
              />
            </Modal>
            <Modal
              title="View Examinee List"
              open={isViewModalVisible}
              onCancel={() => setIsViewModalVisible(false)}
              footer={[
                <Button key="close" onClick={() => setIsViewModalVisible(false)}>
                  Close
                </Button>,
              ]}
              width={600}
            >
              {selectedAssignment && (
                <div className="view-modal">
                  <Title level={5} className="box-header">
                    Examinees for {selectedAssignment.assignedDate}, {selectedAssignment.timeSlot}
                  </Title>
                  <ul>
                    {selectedAssignment.examineeList.length > 0 ? (
                      selectedAssignment.examineeList.map((examinee, index) => (
                        <li key={index}>{examinee}</li>
                      ))
                    ) : (
                      <Text>No examinees assigned.</Text>
                    )}
                  </ul>
                </div>
              )}
            </Modal>
            <Modal
              title={selectedAssignment ? 'Edit Proctor Assignment' : 'Assign New Proctor'}
              open={isEditModalVisible}
              onOk={() => (selectedAssignment ? form.submit() : assignForm.submit())}
              onCancel={() => {
                setIsEditModalVisible(false);
                form.resetFields();
                assignForm.resetFields();
              }}
              okText="Save"
              cancelText="Cancel"
              width={600}
            >
              <Form
                form={selectedAssignment ? form : assignForm}
                layout="vertical"
                onFinish={selectedAssignment ? handleEditSubmit : handleAssignSubmit}
              >
                <Form.Item
                  name="name"
                  label="Name"
                  rules={[{ required: true, message: 'Please enter Name' }]}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[{ required: true, message: 'Please enter Email' }, { type: 'email', message: 'Invalid email' }]}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="assignedDate"
                  label="Assigned Date"
                  rules={[{ required: true, message: 'Please select Assigned Date' }]}
                >
                  <DatePicker
                    style={{ width: '100%' }}
                    dateRender={dateRender}
                  />
                </Form.Item>
                <Form.Item
                  name="timeSlot"
                  label="Time Slot"
                  rules={[{ required: true, message: 'Please select Time Slot' }]}
                >
                  <Select>
                    <Option value="9:00 AM - 12:00 PM">9:00 AM - 12:00 PM</Option>
                    <Option value="1:00 PM - 3:00 PM">1:00 PM - 3:00 PM</Option>
                  </Select>
                </Form.Item>
                <Form.Item
                  name="status"
                  label="Status"
                  rules={[{ required: true, message: 'Please select Status' }]}
                >
                  <Select>
                    <Option value="Active">Active</Option>
                    <Option value="Unavailable">Unavailable</Option>
                  </Select>
                </Form.Item>
                <ExamineeCountDisplay formInstance={selectedAssignment ? form : assignForm} />
              </Form>
            </Modal>
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default ProctorAssignment;