import {
    Injectable,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { PermissionEntity } from './entities/permission.entity';
import { RolePermissionEntity } from './entities/role-permission.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { UserPermissionEntity } from './entities/user-permission.entity';
import { RoleEntity } from './entities/role.entity';
import { ADMIN_ROLES, ADMIN_OPERATION_PERMISSIONS } from '../common/constants/permission.constants';

@Injectable()
export class PermissionService {
    constructor(
        @InjectRepository(PermissionEntity)
        private readonly permissionRepo: Repository<PermissionEntity>,
        @InjectRepository(RolePermissionEntity)
        private readonly rolePermissionRepo: Repository<RolePermissionEntity>,
        @InjectRepository(UserRoleEntity)
        private readonly userRoleRepo: Repository<UserRoleEntity>,
        @InjectRepository(UserPermissionEntity)
        private readonly userPermissionRepo: Repository<UserPermissionEntity>,
        @InjectRepository(RoleEntity)
        private readonly roleRepo: Repository<RoleEntity>,
    ) {}

    async getUserPermissionCodes(userId:string) {
        // 直接获取用户权限 user-permission 和 permission 表 关联查询
        const direct = await this.userPermissionRepo
            .createQueryBuilder('up')
            .innerJoin(PermissionEntity,'p','p.id = up.permission_Id')
            .where('up.user_Id = :userId',{userId})
            .andWhere('p.status = 1')
            .andWhere('p.deleted = false')
            .select('p.permission_code','code')
            .getRawMany<{code:string}>();

        // 基于角色的权限
        const viaRole = await this.userRoleRepo
            .createQueryBuilder('ur')
            .innerJoin(RolePermissionEntity,'rp','rp.role_Id = ur.role_Id')
            .innerJoin(PermissionEntity,'p','p.id = rp.permission_Id')
            .where('ur.user_Id = :userId',{userId})
            .andWhere('p.status = 1')
            .andWhere('p.deleted = false')
            // DISTINCT 去重 不同的角色可能有相同的权限 而一个用户可能有多个角色
            .select('DISTINCT p.permission_code','code')
            .getRawMany<{code:string}>();

        // 合并直接权限和基于角色的权限
        const set = new Set<string>([
            ...direct.map(item => item.code),
            ...viaRole.map(item => item.code),
        ])

        // 获取用户绑定的角色编码
        // 检查用户是否是管理员
        const roleCodes = await this.userRoleRepo
            .createQueryBuilder('ur')
            .innerJoin(RoleEntity,'r','r.id = ur.role_Id')
            .where('ur.user_Id = :userId',{userId})
            .andWhere('r.status = 1')
            .select('r.role_code','roleCode')
            .getRawMany<{roleCode:string}>();
        console.log(roleCodes,'////');
        // 检查用户是否是管理员
        const isAdmin = roleCodes.some( r => (
            // ADMIN_ROLES 类型不一定为 readonly string[] 所以需要断言为 readonly string[]
            ADMIN_ROLES as readonly string[]
        ).includes(r.roleCode));
        console.log(isAdmin,'????');

        if(isAdmin) {
            for(const code of ADMIN_OPERATION_PERMISSIONS) {
                set.add(code);
            }
        }

        return [...set];
    }
}
