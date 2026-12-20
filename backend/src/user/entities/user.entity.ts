import { Entity, PrimaryColumn, Column } from 'typeorm';
import { bigintTransformer } from '../../common/transformers/bigint.transformer';

@Entity('kh_user')
export class UserEntity {
    @PrimaryColumn({type: 'bigint',transformer: bigintTransformer})
    id!: number;

    @Column({type: 'varchar',length:50})
    username!: string;

    @Column({type: 'varchar',length:255})
    password!: string;

    @Column({type: 'varchar',name:'real_name',length:50,nullable:true})
    realName!: string | null;

    @Column({type: 'varchar',length:500,nullable:true})
    avatar!: string | null;

    @Column({type: 'varchar',length:500,nullable:true})
    emailVerified!: string | null;
}
