import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserEntity } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { RoleEntity } from './entities/role.entity';
// 操作数据库表的仓库类型 用于执行数据库操作
// 例如：查询、插入、更新、删除等
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { compare } from 'bcryptjs';
import { PermissionService } from './permission.service';
import { AuthUser } from '../auth/auth-user.interface';
import { TeamService } from '../team/team.service';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepo: Repository<UserEntity>,
        @InjectRepository(UserRoleEntity)
        private readonly userRoleRepo: Repository<UserRoleEntity>,
        @InjectRepository(RoleEntity)
        private readonly roleRepo: Repository<RoleEntity>,
        private readonly permissionService: PermissionService,
        private readonly teamService: TeamService,
    ) {}

    async findByUsername(username:string) : Promise<UserEntity | null> {
        return this.userRepo.findOne({
            where: {
                username,
                deleted:false, // 未删除用户
            }
        });
    }

    // 获得用户的角色编码
    async getRoleCodes(userId: string) : Promise<string[]> {
        // 接收用户 ID，从用户角色关联表 kh_user_role 开始查询，
        // 通过内连接关联角色表 kh_role，
        // 按角色 ID 匹配两张表，
        // 并按用户 ID 筛选当前用户，
        // 只保留状态正常的角色，
        // 最终返回该用户的角色编码列表。
        const rows = await this.userRoleRepo
        // 复杂查询 手动拼接查询语句 sql
        // ur 是 user-role 表的别名 简称
        .createQueryBuilder('ur')
        // 内联查询
        .innerJoin(RoleEntity, 'r', 'r.id = ur.role_Id')
        .where('ur.user_Id = :userId', { userId })
        .andWhere('r.status = 1')
        .select('r.role_code','roleCode')
        .getRawMany<{roleCode:string}>();

        return rows.map((r) => r.roleCode);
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
        console.log(roles,'????');

        // 获得用户权限
        // 权限守卫
        const permissions = await this.permissionService.getUserPermissionCodes(user.id);
        console.log(permissions,'????');
        
        return this.toAuthUser(user,roles,permissions);
    }

    // 为什么需要把 UserEntity 传进去？
    // validateCredentials() 在登录校验时已经通过 findByUsername() 查出了完整的 UserEntity。
    // 它直接传进去，就可以：
    // 1.复用已经查询到的数据，不需要为了 id、username 等字段再查一次数据库。
    // 2.一次性提供同一用户的一组完整信息，不必传入大量零散参数。
    // 3.在转换时只挑出认证需要的字段，排除密码和其他数据库字段。
    async toAuthUser(user: UserEntity, roles: string[], permissions: string[]) : Promise<AuthUser>{
        const teamIds = await this.teamService.listAccessibleTeamIds(user.id);
        return {
            userId: user.id,
            username: user.username,
            realName: user.realName,
            email: user.email,
            avatar: user.avatar,
            roles,
            permissions,
            teamIds
        }
    }

    // 更新用户最后登录时间
    async touchLastLogin(userId: string) : Promise<void> {
        await this.userRepo.update(userId, {
            lastLoginAt: new Date(),
        });
    }
}
