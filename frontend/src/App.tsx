// 后台应用布局
// 侧边导航栏 + 顶部栏 + 主内容区的经典三栏布局
import AppLayout from './layouts/AppLayout'
import LoginPage from './pages/LoginPage'
import useAuth from './hooks/useAuth'
import { 
  Navigate,
  Routes,
  Route,
} from 'react-router-dom'
import type { ReactNode } from 'react'

function Guard({ children }: { children: ReactNode }) { 
  // hooks
  const user = useAuth();
  if (!user) 
    // 未登录 重定向到登录页
    // replace 替换当前浏览器历史记录，不新增一条历史，规避返回按钮再次回到受保护路由，反复跳转
    return <Navigate to="/login" replace />
  return children
}

function App() {

  return (
    // 在 JSX 里，return 出来的内容只能有一个根节点，不能直接并列多个元素
    <>
      {/* 二级路由 */}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={
          <Guard>
            <AppLayout />
          </Guard>
        } />
      </Routes>
    </>
  )
}

export default App
