// psql 的 bigint 太大，超出了 JS 的安全数字范围，直接读取会丢失精度。
// 转换器查出来自动转换成字符串，存的时候不动，保存雪花 ID 不变。
// 程序 => 数据库 值的转换

import { ValueTransformer } from 'typeorm';

export const bigintTransformer: ValueTransformer =  {
    to: (v) => v,
    from: (v) => (v == null ? v : String(v))
}
