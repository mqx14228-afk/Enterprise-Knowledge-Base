import { Injectable } from '@nestjs/common';
import { UserEntity } from './entities/user.entity';
// 操作数据库表的仓库类型 用于执行数据库操作
// 例如：查询、插入、更新、删除等
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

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
    async validateCredentials(username: string, password: string) {
        const user = await this.findByUsername(username);
        return {
            username,
            password,
        }
    }
}
