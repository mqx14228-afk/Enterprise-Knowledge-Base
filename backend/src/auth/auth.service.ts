import { Injectable } from '@nestjs/common';
import { LoginDto } from './auth.dto';
import { UserService } from '../user/user.service';

// 登录结果
export interface LoginResult {
    accessToken: string; // 访问令牌
    refreshToken: string; // 刷新令牌
    tokenType: 'Bearer'; // 令牌类型
    expires: number; // 过期时间
}

@Injectable()
export class AuthService {
    constructor(private readonly userService: UserService) {

    }
    async login(loginDto: LoginDto) : Promise<LoginResult> {
        const user = await this.userService.validateCredentials(
            loginDto.username,
            loginDto.password,
        );
        console.log(user);
        // 更新用户最后登录时间
        await this.userService.touchLastLogin(user.userId);
        return {
            accessToken: '123456',
            refreshToken: '123456',
            tokenType: 'Bearer',
            expires: 3600, // 1小时过期
        }
    }
}
