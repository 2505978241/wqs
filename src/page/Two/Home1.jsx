// 建议重命名为：Layout.jsx 或 AppLayout.jsx
// 并修正组件导出名为文件名

// Home1.jsx 应改为：
import React from 'react';
import { Layout, Menu, theme } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AppstoreOutlined, MailOutlined, SettingOutlined } from '@ant-design/icons';

const { Header, Content, Sider } = Layout;

const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation(); // 添加以获取当前路径
  
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 修正菜单项，确保路由准确
  const items = [
    {
      key: '/two/type',
      label: '合同分类管理',
      icon: <MailOutlined />,
    },
    {
      key: '/two/list',
      label: '合同列表',
      icon: <AppstoreOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'sub4',
      label: '其他功能',
      icon: <SettingOutlined />,
      children: [
        {
          key: '/three/option1',
          label: '选项1',
        },
        {
          key: '/three/option2',
          label: '选项2',
        },
      ],
    },
  ];

  const onClick = (e) => {
    if (e.key.startsWith('/')) {
      navigate(e.key);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={256} style={{ background: colorBgContainer }}>
        <div style={{ height: 32, margin: 16, background: 'rgba(0, 0, 0, 0.2)', borderRadius: 6 }} />
        
        <Menu
          onClick={onClick}
          style={{ borderRight: 0 }}
          selectedKeys={[location.pathname]} // 根据当前路径高亮菜单
          defaultOpenKeys={['sub4']}
          mode="inline"
          items={items}
        />
      </Sider>
      
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer, marginBottom: 24 }}>
          <div style={{ padding: '0 24px', fontSize: 18, fontWeight: 'bold' }}>
            合同管理系统
          </div>
        </Header>
        
        <Content style={{ margin: '0 16px 24px 16px' }}>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Outlet /> {/* 这里会渲染 Type.jsx 或 List.jsx */}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout; // 确保导出名与文件名一致