import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserEntity } from './entities/user.entity';
// 操作数据库表的仓库类型 用于执行数据库操作
// 例如：查询、插入、更新、删除等
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { compare } from 'bcryptjs';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepo: Repository<UserEntity>,
    ) {}

    async findByUsername(username:string) : Promise<UserEntity | null> {
        return this.userRepo.findOne({
            where: {
                username,
                deleted:false, // 未删除用户
            }
        });
    }

    // 登录验证流程
    async validateCredentials(username: string, password: string) {
        const user = await this.findByUsername(username);
        console.log(user,'????');
        // 先验证用户名
        if(!user) {
            throw new UnauthorizedException('用户名或密码错误');
        }
        // 再验证用户是否被禁用
        if(user.status !== 1) {
            throw new UnauthorizedException('用户已被禁用');
        }
        // 验证邮箱
        if(user.emailVerified === 0) {
            throw new UnauthorizedException('邮箱未验证');
        }
        // 比对密码
        const ok = await compare(password,user.password);
        if(!ok) {
            throw new UnauthorizedException('用户名或密码错误');
        }

        // 获得用户的角色编码                                               
        const roles = await this.getRoleCodes(user.id);
        
        return {
            username,
            password,
        }
    }
}
