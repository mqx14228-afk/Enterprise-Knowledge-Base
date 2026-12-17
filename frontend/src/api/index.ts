// 登录模块的 api
export const authApi = {
    login:async (username: string, password: string) => {
        return await request.post('/auth/login', {username, password})
    }
}