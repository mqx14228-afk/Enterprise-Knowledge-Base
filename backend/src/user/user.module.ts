import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { RoleEntity } from './entities/role.entity';

@Module({
  imports: [
    // 把 UserEntity 注册到 TypeOrmModule 中，让 Nest 自动生成对应的 Repository 实例，方便注入使用
    // forFeature() 模块级别注册，告诉 Nest + TypeOrmModule 当前这个模块需要用哪些实体，给这些实体自动生成 Repository 只能在这俄格模块里注入使用
    TypeOrmModule.forFeature([
      UserEntity,
      UserRoleEntity,
      RoleEntity,
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
  // 导出UserService， 用于在其他模块中注入
  exports: [UserService]
})
export class UserModule {}
