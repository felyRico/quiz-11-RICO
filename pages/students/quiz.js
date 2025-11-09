import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message, Popconfirm } from 'antd';

const { Column } = Table;

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/students');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (e) {
      message.error('Failed to fetch students');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values) => {
    setLoadingSubmit(true);
    try {
      if (editingStudent) {
        const res = await fetch(`/api/students/${editingStudent.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error('Failed to update');
        message.success('Student updated');
      } else {
        const res = await fetch('/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error('Failed to add');
        message.success('Student added');
      }
      fetchStudents(); // Refresh list
    } catch (e) {
      message.error('Operation failed');
    } finally {
      setLoadingSubmit(false);
    }
    setIsModalVisible(false);
    setEditingStudent(null);
    form.resetFields();
  };

  const openAddModal = () => {
    setEditingStudent(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingStudent(record);
    form.setFieldsValue({
      name: record.name,
      nis: record.nis,
      class: record.class,
      major: record.major,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    setLoadingDelete(true);
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete');
      message.success('Student deleted');
      fetchStudents(); // Refresh list
    } catch (e) {
      message.error('Failed to delete student');
    } finally {
      setLoadingDelete(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.major.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: 24 }}>
      <h1>Students</h1>
      <Input
        placeholder="Search by name or major"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: 16, width: 300 }}
      />
      <Button type="primary" onClick={openAddModal} style={{ marginBottom: 16, marginLeft: 16 }}>
        Add Student
      </Button>

      <Table dataSource={filteredStudents} loading={loading} rowKey="id" pagination={{ pageSize: 10 }}>
        <Column title="Name" dataIndex="name" key="name" sorter={(a, b) => a.name.localeCompare(b.name)} />
        <Column title="NIS" dataIndex="nis" key="nis" />
        <Column title="Class" dataIndex="class" key="class" sorter={(a, b) => a.class.localeCompare(b.class)} />
        <Column title="Major" dataIndex="major" key="major" />
        <Column
          title="Actions"
          key="actions"
          render={(_, record) => (
            <>
              <Button type="link" onClick={() => handleEdit(record)}>
                Edit
              </Button>
              <Popconfirm
                title="Delete this student?"
                onConfirm={() => handleDelete(record.id)}
                okText="Yes"
                cancelText="No"
              >
                <Button type="link" danger loading={loadingDelete}>
                  Delete
                </Button>
              </Popconfirm>
            </>
          )}
        />
      </Table>

      <Modal
        title={editingStudent ? 'Edit Student' : 'Add Student'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingStudent(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} onFinish={handleSubmit} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nis" label="NIS" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="class" label="Class" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="major" label="Major" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loadingSubmit}>
              {editingStudent ? 'Save' : 'Create'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
