import { useState } from 'react';
import { Button, Layout, theme, Card, Table, Typography, Input, DatePicker, Select, Space, Checkbox, Modal } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, SearchOutlined } from '@ant-design/icons';
import Sidebar from '../Sidebar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faUndo } from '@fortawesome/free-solid-svg-icons';
import moment from 'moment';
import '../../../sass/Admin/applicantManagement.scss';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const { Option } = Select;

// Fake data
const initialApplicants = [
  { key: '1', name: 'John Doe', email: 'john@example.com', preferredTime: '9:00 AM', examDate: '2025-07-19', selected: false },
  { key: '2', name: 'Jane Smith', email: 'jane@example.com', preferredTime: '10:00 AM', examDate: '2025-07-18', selected: false },
  { key: '3', name: 'Mark Johnson', email: 'mark@example.com', preferredTime: '11:00 AM', examDate: '2025-07-17', selected: false },
];

// Fake archived data
const archivedApplicants = [
  { key: '4', name: 'Alice Brown', email: 'alice@example.com', preferredTime: '1:00 PM', examDate: '2025-07-16' },
  { key: '5', name: 'Bob Wilson', email: 'bob@example.com', preferredTime: '2:00 PM', examDate: '2025-07-15' },
];

const ApplicantManagement = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [applicants, setApplicants] = useState(initialApplicants);
  const [searchText, setSearchText] = useState('');
  const [dateFilter, setDateFilter] = useState(null);
  const [sortOrder, setSortOrder] = useState('none');
  const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
  const [isArchiveViewModalVisible, setIsArchiveViewModalVisible] = useState(false);

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value);
    filterApplicants(value, dateFilter, sortOrder);
  };

  // Handle date filter
  const handleDateFilter = (date) => {
    setDateFilter(date);
    filterApplicants(searchText, date, sortOrder);
  };

  // Handle sort
  const handleSort = (value) => {
    setSortOrder(value);
    filterApplicants(searchText, dateFilter, value);
  };

  // Handle individual checkbox
  const handleCheckboxChange = (key, checked) => {
    const updatedApplicants = applicants.map(applicant =>
      applicant.key === key ? { ...applicant, selected: checked } : applicant
    );
    setApplicants(updatedApplicants);
  };

  // Handle check all
  const handleCheckAll = (checked) => {
    const updatedApplicants = applicants.map(applicant => ({
      ...applicant,
      selected: checked,
    }));
    setApplicants(updatedApplicants);
  };

  // Filter and sort applicants
  const filterApplicants = (search, date, sort) => {
    let filtered = [...initialApplicants];

    // Search by name or email
    if (search) {
      filtered = filtered.filter(
        applicant =>
          applicant.name.toLowerCase().includes(search.toLowerCase()) ||
          applicant.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter by exam date
    if (date) {
      filtered = filtered.filter(applicant =>
        moment(applicant.examDate).isSame(date, 'day')
      );
    }

    // Sort A-Z
    if (sort !== 'none') {
      filtered.sort((a, b) => {
        if (sort === 'asc') return a.name.localeCompare(b.name);
        return b.name.localeCompare(a.name);
      });
    }

    // Preserve selected state
    filtered = filtered.map(f => {
      const existing = applicants.find(a => a.key === f.key);
      return { ...f, selected: existing ? existing.selected : false };
    });

    setApplicants(filtered);
  };

  // Handle archive all
  const showArchiveModal = () => {
    setIsArchiveModalVisible(true);
  };

  const handleArchiveAll = () => {
    alert('Archiving all selected applicants');
    setIsArchiveModalVisible(false);
    setApplicants(applicants.map(applicant => ({ ...applicant, selected: false })));
  };

  // Handle archive view
  const showArchiveViewModal = () => {
    setIsArchiveViewModalVisible(true);
  };

  const handleArchiveViewCancel = () => {
    setIsArchiveViewModalVisible(false);
  };

  // Handle restore
  const handleRestore = (name) => {
    alert(`Restore ${name}`);
  };

  // Check if any applicants are selected
  const hasSelected = applicants.some(applicant => applicant.selected);

  // Table columns for main table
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
        <Button
          type="link"
          icon={<FontAwesomeIcon icon={faTrash} />}
          onClick={() => alert(`Archive ${record.name}`)}
        />
      ),
      width: 100,
    },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Preferred Time', dataIndex: 'preferredTime', key: 'preferredTime' },
    { title: 'Exam Date', dataIndex: 'examDate', key: 'examDate' },
  ];

  // Table columns for archive view
  const archiveColumns = [
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button
          type="link"
          icon={<FontAwesomeIcon icon={faUndo} />}
          onClick={() => handleRestore(record.name)}
        />
      ),
      width: 100,
    },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Preferred Time', dataIndex: 'preferredTime', key: 'preferredTime' },
    { title: 'Exam Date', dataIndex: 'examDate', key: 'examDate' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <Sidebar />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <Button
            type="text"
            icon={collapsed ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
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
          <h3>Applicant Management</h3>
          <Card variant="outlined">
            <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
              <Space>
                <Input
                  prefix={<SearchOutlined />}
                  placeholder="Search applicants"
                  value={searchText}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 200 }}
                />
                <DatePicker
                  onChange={handleDateFilter}
                  placeholder="Filter by Exam Date"
                />
                <Select
                  defaultValue="none"
                  style={{ width: 120 }}
                  onChange={handleSort}
                >
                  <Option value="none">Sort</Option>
                  <Option value="asc">A-Z</Option>
                  <Option value="desc">Z-A</Option>
                </Select>
                {hasSelected && (
                  <Button
                    type="link"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={showArchiveModal}
                    className="archive-all-button"
                  />
                )}
              </Space>
              <Button
                type="primary"
                onClick={showArchiveViewModal}
                className="archive-button"
              >
                Archive View
              </Button>
            </Space>
            <Table
              columns={columns}
              dataSource={applicants}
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
              <p>Are you sure you want to archive all selected applicants?</p>
            </Modal>
            <Modal
              title="Archived Applicants"
              open={isArchiveViewModalVisible}
              onCancel={handleArchiveViewCancel}
              footer={[
                <Button key="close" onClick={handleArchiveViewCancel}>
                  Close
                </Button>,
              ]}
              width={800}
            >
              <Table
                columns={archiveColumns}
                dataSource={archivedApplicants}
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

export default ApplicantManagement;