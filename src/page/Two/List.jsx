import React, { useState, useEffect } from 'react';
import { 
  Button, 
  Drawer, 
  Table, 
  Input, 
  Select, 
  Form, 
  message, 
  Space, 
  Popconfirm, 
  Modal,
  Descriptions,
  Tag 
} from 'antd';

const { Option } = Select;
const { Search } = Input;

export default function List() {
  // 抽屉控制状态
  const [open, setOpen] = useState(false);
  // 详情弹窗控制状态
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  
  // 列表数据
  const [dataSource, setDataSource] = useState([
    { id: 'HT10001', name: '年度销售合同', nature: '正式', type: '普通', signer: '张三', date: '2023-10-01' },
    { id: 'HT10002', name: '紧急采购单', nature: '临时', type: '紧急', signer: '李四', date: '2023-10-05' }
  ]);
  
  // 搜索关键字
  const [searchText, setSearchText] = useState('');
  
  // 合同类别选项数据 (接口 http://localhost:3000/type 返回的数据)
  const [contractTypes, setContractTypes] = useState([]);
  
  // 当前操作模式：'add' (新增) | 'edit' (修改)
  const [mode, setMode] = useState('add');
  
  // 当前查看/编辑的记录
  const [currentRecord, setCurrentRecord] = useState({});

  // Form 实例
  const [form] = Form.useForm();

  // (8) 初始化获取合同类别数据 (适配提供的JSON结构)
  useEffect(() => {
    // 真实环境使用 fetch 请求
    /*
    fetch('http://localhost:3000/type')
      .then(res => res.json())
      .then(data => {
        // 根据你提供的结构，数据在 type 字段中
        if (data && data.type) {
          setContractTypes(data.type);
        }
      })
      .catch(err => message.error('获取合同类别失败'));
    */
   
    // --- 模拟数据开始 (完全匹配你提供的 JSON 结构) ---
    setTimeout(() => {
      const mockResponse = {
        "type": [
            {
                "id": "fee3",
                "name": "普通",
                "status": false
            },
            {
                "id": "ce15",
                "name": "紧急",
                "status": false
            }
        ]
      };
      // 提取 type 数组并赋值给 state
      setContractTypes(mockResponse.type);
    }, 100);
    // --- 模拟数据结束 ---
  }, []);

  // 过滤后的列表数据
  const filteredData = dataSource.filter(item => 
    item.name.includes(searchText) || item.id.includes(searchText)
  );

  // 表格列定义
  const columns = [
    { title: '合同编号', dataIndex: 'id', key: 'id' },
    { title: '合同名称', dataIndex: 'name', key: 'name' },
    { title: '合同性质', dataIndex: 'nature', key: 'nature' },
    // 这里展示的是 name (例如: 普通, 紧急)
    { title: '合同类别', dataIndex: 'type', key: 'type' },
    { title: '签订人', dataIndex: 'signer', key: 'signer' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <a onClick={() => handleDetail(record)}>详情</a>
          <a onClick={() => handleEdit(record)}>修改</a>
          <Popconfirm title="确定要删除吗?" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <a style={{ color: 'red' }}>删除</a>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 打开新增抽屉
  const showAddDrawer = () => {
    setMode('add');
    form.resetFields();
    // (7) 自动生成随机编号
    const randomId = 'HT' + Math.floor(Math.random() * 1000000);
    form.setFieldsValue({ id: randomId });
    setOpen(true);
  };

  // 打开修改抽屉
  const handleEdit = (record) => {
    setMode('edit');
    setCurrentRecord(record);
    form.setFieldsValue(record);
    setOpen(true);
  };

  // 关闭抽屉
  const onClose = () => {
    setOpen(false);
    form.resetFields();
  };

  // (9) 完成添加功能及修改功能
  const onFinish = (values) => {
    if (mode === 'add') {
      const newData = {
        ...values,
        date: new Date().toISOString().split('T')[0],
      };
      setDataSource([...dataSource, newData]);
      message.success('添加成功');
    } else {
      const newData = dataSource.map(item => {
        if (item.id === currentRecord.id) {
          return { ...item, ...values };
        }
        return item;
      });
      setDataSource(newData);
      message.success('修改成功');
    }
    onClose();
  };

  // (11) 删除功能
  const handleDelete = (id) => {
    const newData = dataSource.filter(item => item.id !== id);
    setDataSource(newData);
    message.success('删除成功');
  };

  // (10) 详情功能
  const handleDetail = (record) => {
    setCurrentRecord(record);
    setDetailModalOpen(true);
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* (6) 头部关键字搜索 + 清空按钮 */}
      <div style={{ marginBottom: 16, display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        <Search 
          placeholder="输入编号或名称搜索" 
          allowClear 
          enterButton="搜索" 
          style={{ width: 300 }}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <Button onClick={() => setSearchText('')}>清空条件</Button>
        <Button type="primary" onClick={showAddDrawer}>
          + 新增合同
        </Button>
      </div>

      {/* 列表展示 */}
      <Table rowKey="id" columns={columns} dataSource={filteredData} pagination={{ pageSize: 5 }} />

      {/* 新增/修改 抽屉 */}
      <Drawer
        title={mode === 'add' ? "新增合同" : "修改合同"}
        closable={{ 'aria-label': 'Close Button' }}
        onClose={onClose}
        open={open}
        width={400}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item label="合同编号" name="id">
            <Input disabled />
          </Form.Item>
          
          <Form.Item label="合同名称" name="name" rules={[{ required: true, message: '请输入合同名称' }]}>
            <Input placeholder="请输入合同名称" />
          </Form.Item>

          {/* (7) 合同性质选择 (这里保持原有的固定选项，与 type 区分开) */}
          <Form.Item label="合同性质" name="nature" rules={[{ required: true, message: '请选择合同性质' }]}>
            <Select placeholder="请选择合同性质">
              <Option value="正式">正式</Option>
              <Option value="临时">临时</Option>
              <Option value="框架">框架</Option>
              <Option value="补充">补充</Option>
            </Select>
          </Form.Item>

          {/* (8) 合同类别选择 (数据来自 http://localhost:3000/type) */}
          <Form.Item label="合同类别" name="type" rules={[{ required: true, message: '请选择合同类别' }]}>
            <Select placeholder="请选择合同类别">
              {contractTypes.map(item => (
                // 这里使用 name 作为显示和值
                <Option key={item.id} value={item.name}>{item.name}</Option>
              ))}
            </Select>
          </Form.Item>

          {/* (9) 合同签订人选择 */}
          <Form.Item label="签订人" name="signer" rules={[{ required: true, message: '请选择签订人' }]}>
            <Select placeholder="请选择签订人">
              <Option value="张三">张三</Option>
              <Option value="李四">李四</Option>
              <Option value="王五">王五</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              {mode === 'add' ? '立即添加' : '保存修改'}
            </Button>
          </Form.Item>
        </Form>
      </Drawer>

      {/* (10) 合同列表详情功能 */}
      <Modal
        title="合同详情"
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalOpen(false)}>
            关闭
          </Button>
        ]}
      >
        {currentRecord && Object.keys(currentRecord).length > 0 && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="合同编号">{currentRecord.id}</Descriptions.Item>
            <Descriptions.Item label="合同名称">{currentRecord.name}</Descriptions.Item>
            <Descriptions.Item label="合同性质">
               <Tag color="blue">{currentRecord.nature}</Tag>
            </Descriptions.Item>
            {/* 详情页展示接口返回的 name */}
            <Descriptions.Item label="合同类别">{currentRecord.type}</Descriptions.Item>
            <Descriptions.Item label="签订人">{currentRecord.signer}</Descriptions.Item>
            <Descriptions.Item label="签订日期">{currentRecord.date}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}