import { useState } from 'react'
import {
    Button,
    Form,
    Card,
    message,
    Input,
} from 'antd'
import {
    // 登录完成后可以跳转到首页或指定页面
    useNavigate,
} from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { authApi } from '../api'

function LoginPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  return (
    <>
      <div className="kh-login">
        <Card className="kh-login-card">
            <div className="kh-login-title">
                <BrandLogo size={40} />
                <h1>Knowledge Hub</h1>
                <p>登录后使用文档、检索、问答与图谱</p>
            </div>
        </Card>
        <Form layout="vertical" initialValues={{username:"user", password:"123456"}} onFinish={async (values: {username: string, password: string}) => {
          setLoading(true)
          try {
            const result = await authApi.login(values.username, values.password)
          } catch (err) {
            
          }
        }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input size="large" placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password size="large" placeholder="请输入密码" />
          </Form.Item>
          <Button type="primary" htmlType="submit" size="large" block loading={loading}>登录</Button>
        </Form>
      </div>
    </>
  )
}

export default LoginPage
