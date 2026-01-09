import React, { useState, useEffect } from 'react'
import { Button, Modal, Table, Switch, message } from 'antd'
import axios from 'axios'

export default function Type() {
    const [list, setList] = useState([])
    const [modalVisible, setModalVisible] = useState(false)
    const [currentType, setCurrentType] = useState({ id: null, name: '', status: false })

    // 获取列表
    useEffect(() => {
        getList()
    }, [])

    const getList = () => {
        axios.get('http://localhost:3000/type')
            .then(res => setList(res.data))
            .catch(() => message.error('获取失败'))
    }

    // 保存/更新
    const saveType = () => {
        if (!currentType.name.trim()) return message.warning('请输入名称')
        
        const url = currentType.id 
            ? `http://localhost:3000/type/${currentType.id}`
            : 'http://localhost:3000/type'
        
        const method = currentType.id ? axios.put : axios.post
        
        method(url, currentType)
            .then(() => {
                message.success('操作成功')
                setModalVisible(false)
                resetForm()
                getList()
            })
            .catch(() => message.error('操作失败'))
    }

    // 切换状态
    const toggleStatus = (record) => {
        const newStatus = !record.status
        axios.patch(`http://localhost:3000/type/${record.id}`, { status: newStatus })
            .then(() => {
                message.success(newStatus ? '已启用' : '已停用')
                getList()
            })
            .catch(() => message.error('操作失败'))
    }

    // 重置表单
    const resetForm = () => {
        setCurrentType({ id: null, name: '', status: false })
    }

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: '分类名称',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: status => (
                <Switch checked={status} checkedChildren="启用" unCheckedChildren="停用" />
            )
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <div>
                    <Button 
                        type="link" 
                        onClick={() => toggleStatus(record)}
                        style={{ color: record.status ? 'red' : 'green' }}
                    >
                        {record.status ? '停用' : '启用'}
                    </Button>
                    <Button 
                        type="link" 
                        onClick={() => {
                            setCurrentType({ ...record })
                            setModalVisible(true)
                        }}
                    >
                        修改
                    </Button>
                </div>
            )
        }
    ]

    return (
        <div>
            <div style={{ marginBottom: 16 }}>
                <Button 
                    type="primary" 
                    onClick={() => {
                        resetForm()
                        setModalVisible(true)
                    }}
                >
                    添加分类
                </Button>
            </div>
            
            <Modal
                title={currentType.id ? '修改分类' : '添加分类'}
                open={modalVisible}
                onOk={saveType}
                onCancel={() => {
                    setModalVisible(false)
                    resetForm()
                }}
                destroyOnClose={true}
            >
                <div style={{ marginBottom: 16 }}>
                    <label>分类名称：</label>
                    <input 
                        type="text" 
                        value={currentType.name}
                        onChange={e => setCurrentType({ ...currentType, name: e.target.value })}
                        style={{ 
                            width: '100%', 
                            padding: '8px', 
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px'
                        }}
                        placeholder="请输入分类名称"
                    />
                </div>
                <div>
                    <label style={{ marginRight: 8 }}>状态：</label>
                    <Switch 
                        checked={currentType.status}
                        onChange={checked => setCurrentType({ ...currentType, status: checked })}
                        checkedChildren="启用"
                        unCheckedChildren="停用"
                    />
                </div>
            </Modal>
            
            <Table 
                columns={columns} 
                dataSource={list} 
                rowKey="id"
            />
        </div>
    )
}