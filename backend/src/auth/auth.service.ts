import { Injectable } from '@nestjs/common';
import { LoginDto } from './auth.dto';

// 登录结果
export interface LoginResult {
    accessToken: string; // 访问令牌
    refreshToken: string; // 刷新令牌
    tokenType: 'Bearer'; // 令牌类型
    expires: number; // 过期时间
}

@Injectable()
export class AuthService {
    async login(loginDto: LoginDto) : Promise<LoginResult> {
        return {
            accessToken: '123456',
            refreshToken: '123456',
            tokenType: 'Bearer',
            expires: 3600, // 1小时过期
        }
    }
}
