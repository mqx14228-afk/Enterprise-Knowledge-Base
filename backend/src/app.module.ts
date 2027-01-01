import {
  Module,
  ValidationPipe // 全局管道 校验用户输入表单数据
} from '@nestjs/common';
// 全局管道 搭建业务流 用户输入表单提交 -> 路由 -> DTO 校验 -> controller -> service -> db
import { APP_PIPE } from '@nestjs/core';

// ORM 模块 搭建数据库
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';

import { UserEntity } from './user/entities/user.entity';
import { UserRoleEntity } from './user/entities/user-role.entity';
import { RoleEntity } from './user/entities/role.entity';
import { PermissionEntity } from './user/entities/permission.entity';
import { RolePermissionEntity } from './user/entities/role-permission.entity';
import { UserPermissionEntity } from './user/entities/user-permission.entity';
import { TeamEntity } from './team/entities/team.entity';
import { TeamMemberEntity } from './team/entities/team-member.entity';

import { UserModule } from './user/user.module';
import { TeamModule } from './team/team.module';

@Module({
  imports: [
    ConfigModule.forRoot({isGlobal: true}),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config : ConfigService) => ({
        type:'postgres' as const,
        host:config.get<string>('POSTGRES_HOST','localhost'),
        port:config.get<number>('POSTGRES_PORT',5432),
        username:config.get<string>('POSTGRES_USER','user'),
        password:config.get<string>('POSTGRES_PASSWORD','123456'),
        database:config.get<string>('POSTGRES_DB','knowledge_hub'),
        entities: [
          UserEntity,
          UserRoleEntity,
          RoleEntity,
          PermissionEntity,
          RolePermissionEntity,
          UserPermissionEntity,
          TeamEntity,
          TeamMemberEntity,
        ],
        synchronize: true,
        logging: true, // 开发时开启日志，sql 对不对，生产环境关闭
      }),
    }),
    AuthModule,
    UserModule,
    TeamModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    },
  ],
})
export class AppModule {}
