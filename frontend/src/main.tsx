import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {
  // 引入全局配置提供器 用于配置 antd 组件库的全局样式
  // 颜色、字体、间距、语言包 国际化
  ConfigProvider,
  // 引入 antd 应用组件 提供全局应用上下文 message、modal 等
  App as AntdApp,
} from 'antd'
import zhCN from 'antd/es/locale/zh_CN'
// 引入路由组件
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      // 配置语言包
      locale={zhCN}
      // 配置主题颜色
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
        },
      }}
    >
      <AntdApp>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  </StrictMode>,
)
