import { 
    Entity, 
    PrimaryColumn, 
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';
import { bigintTransformer } from '../../common/transformers/bigint.transformer';

@Index('uk_kh_user_username', ['username'], {
    unique: true,
    where: 'deleted = false',
})

@Entity('kh_user')
export class UserEntity {
    @PrimaryColumn({type: 'bigint',transformer: bigintTransformer})
    id!: string;

    @Column({type: 'varchar',length:50})
    username!: string;

    @Column({type: 'varchar',length:255})
    password!: string;

    @Column({type: 'varchar',name:'real_name',length:50,nullable:true})
    realName?: string | null;

    @Column({type: 'varchar',length:100,nullable:true})
    email?: string | null;

    @Column({type: 'varchar',length:500,nullable:true})
    avatar?: string | null;

    // 邮箱是否验证
    // 0: 未验证
    // 1: 已验证
    @Column({type: 'smallint',name:'email_verified',default:0})
    emailVerified?: number;

    // 状态
    // 0: 禁用
    // 1: 正常
    @Column({type:'smallint',default:1})
    status?: number;

    // 最后登录时间
    @Column({name:'last_login_at',type:'timestamp',nullable:true})
    lastLoginAt?: Date | null;

    @CreateDateColumn({name: 'created_at',type:'timestamp'})
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updatedAt!: Date;

    @Column({ name: 'deleted', type: 'boolean', default: false })
    deleted!: boolean;
}
