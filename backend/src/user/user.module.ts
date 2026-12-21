import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';

@Module({
  controllers: [UserController],
  providers: [UserService],
  // 导出 UserService，方便在其他模块中注入使用
  exports: [UserService],
})
export class UserModule {}
