# 企业级知识库全栈项目

## 目的

- 完整地将全栈 Agent 项目流程和工程结构理一遍。

## 需求

- 一家本土千人规模的大型装修集团公司，其中 300 人是销售。
- 企业资料分散在不同的系统中（ERP 系统、网站、各部门电脑、纸质文档），公司内部没有统一的知识库。沟通、培训成本高。一个新的销售新人需要培训两周，才能了解公司业务，服务于客户...

1.AI 提效
员工在权限范围内，检索资料，完成工作
2.数据资产
打造企业知识库，企业 AI 大脑。

## 原型设计

后台管理系统
AI Agent 全栈项目

前端 React + TypeScript
后端 Nest.js

- 企业智能知识库登录页
    - 路由守卫
        ```typescript
        <guard>
            <guanli />
        </guard>
        ```
    - 页面布局
        layout 组件
    - UI 组件库
        antd 企业级组件库 专门为后台管理系统设计的组件库
    - nest.js login api token 登录接口

## 项目初始化

### react + typescript + antd 前端

- pnpm i antd
    - Antd Design 是一套开箱即用、规范统一的企业级组件库，它大幅度降低后台管理系统的开发成本、统一 UI 交互，让开发者聚焦业务而非基础界面。组件思维 70% 来自组件库 30% 自定义组件
    - 全局样式配置 国际化
- 路由配置
    pnpm i react-router-dom
    - 路由懒加载
        用户系统，一般要做，每天有很多新用户，用户体验很重要
        后台管理系统，自己人每天用，前端缓存解决了性能问题，没那么有必要懒加载
- 路由守卫
    - Guard 组件
    - hooks useAuth
    - 未登录 重定向到登录页
    - 配置路由
- 自定义组件 BrandLogo
    SVG 图标 数学图形绘制，不会失真

### nest.js 后端

- docker-compose.yml
    Docker Compose 通过配置 yaml 文件定义多容器服务，一键编排、启停整套应用
    1.psql + vector
        关系型数据库（用户、文档元数据、权限等）和向量存储（embedding）
        psql 官方镜像约定 容器首次启动时（数据目录为空），会自动指定挂载到 /docker-entrypoint-initdb.d 目录下的所有 .sql/.sh 文件
        init.sql 做了三件事
        - 建表
        - 预制种子数据 seeds
    2.mongodb
        psql 是关系型数据库，mongodb 是非关系型数据库
        关系型数据库是用「表 + 行 + 列」保存数据，并且可以用表和表之间的关联（关系）来组织数据的数据库
        非关系型数据库是用「文档 + 键值对」保存数据，并且可以用文档和文档之间的关联（关系）来组织数据的数据库
        两者可以这样配合使用：
        - PG：存 chunk_id + embedding向量 + 权限、分类、创建时间、关联文档ID 这类结构化、可检索、要做权限校验的数据
        - Mongo：用同样 chunk_id 作为主键，存原始内容：原文、markdown、标题、各种五花八门的元数据
          init.js 建了文件表

## 表关系

### RBAC（Role-Based Access Control，基于角色的访问控制） 角色权限模型

- kh-user 用户表
- kh-role 角色表
    parent_id 父角色ID 树状结构 用于多级权限展示，sort 排序
    permission_type 不同类型的权限
        1.菜单权限 比如说控制侧边栏能不能看到文档中心路由菜单
        2.接口权限 控制后端能不能调用审核接口
        3.操作权限 控制某个按钮能不能点击
- kh-role_user 角色用户关联表，用户可以有多个角色，角色也可以有多个用户
- kh_user_permission 用户权限关联表，直接授予用户的额外权限
- kh_role_permission 角色权限关联表，角色可以有多个权限，权限也可以有多个角色
- kh_permission 权限表，存储所有权限

## DTO 校验

data transfer object 数据传输对象
路由 -> 控制器 之前，会根据 DTO 校验用户输入
class-validator 提供类型校验的装饰器

## 双 Toekn 机制

- 单 token 机制 JWT（JSON Web Token）
    什么是 JWT？ 登录成功后服务器发给客户端一个自包含的 “凭证纸条”，客户端之后每次请求带上它，服务器不用去查 session 表，就能验证你是谁。
    用户提交登录表单 username password
    后端验证成功 user 对象 -> JWT 颁发一个 token（加盐）-> bearer token -> localStorage
    前端每次请求，都在 Header 中 Authorization 字段带 Bearer token（不会自动带，需要做拦截器，手动添加）
    后端验证 token 有效，verify token 解出 token 里面的用户对象

- cookie + session 机制 传统的登录机制
    cookie 在请求头中 每次请求都会自动带 sessionId
    通过 sessionId -> session 表 session 存储在后端
    后端根据 sessionId 从 session 表中获取用户对象信息
    为什么有了 cookie-session 机制还需要 JWT 机制？
        因为 cookie-session 机制受同源策略的影响，服务器返回 set-cookie，把 sessionId 存储在浏览器的 cookie 中，之后浏览器访问这个网站，自动带上 cookie，cookie 属于同源策略被管控的对象。
        而 Authorization:Bearer token 是前端代码手动放在请求头里的，不是浏览器自动管理的 cookie。只要 CORS 允许这个请求，前端代码就可以自己带上，不受 cookie 的发送规则约束（当然依然要遵守 CORS 策略）。
        - 客户端适配：cookie 受浏览器同源策略：JWT 放在请求头，适配 APP、小程序、前后端分离跨域场景
        - 状态：cookie-session 是由状态的，服务端要存会话；JWT 无状态，服务端不用维护会话，分布式部署时更方便

## ORM 对象关系映射

Entity（实体类）是 ORM 中映射数据库表的类，类的实例对应表中的一行记录。
- @nestjs/config
- @nestjs/typeorm

    userFactory 从环境变量中读取数据库配置
    注册实体类 entities：[UserEntity, RoleEntity, UserRoleEntity, PermissionEntity, RolePermissionEntity]

- auth 模块 鉴权模块
    独立模块 处理 JWT 登录，以后换、加任何鉴权机制
- user 模块 用户模块
    - CRUD user.entity.ts
    - 注册

- orm 流程
    - Entity 实体类 数据库在代码里的镜像
        typeorm 提供了相应的装饰器来定义实体的字段和约束
    - DTO（数据传输对象）
        出入接口的表单校验器，指定前端能传什么、后端能返回什么，挡掉脏数据
        class-validator 提供类型校验的装饰器 class-transformer 提供数据转换的装饰器
        ValidationPipe 校验管道 全局配置 报错信息
    - Repository 仓库类 数据库操作类
        跟数据库对话的 “专属服务员” ，封装了增删改查操作，不需要手动写 SQL 语句。
        - 在 Module 里 TypeOrmModule.forFeature([UserEntity]) 注册实体类，生成 Repository 实例
        - 在 Service 里通过 @InjectRepository(UserEntity) 注入 Repository 实例
        - Service 里调用 Repository 实例的方法（如 find()、findOne()、save()、update()、delete() 等），完成数据库操作

## 错误处理

- nestjs 提供了丰富的错误处理机制
    - 状态码
    - 错误信息
    - 错误码

## 角色

1. role entity
role-code 角色编码 和 role-name 解耦
role-name 可以改变 role-code 不能改变
status 角色状态 1 正常 0 禁用

## 模块划分的准则

- 每个模块负责一个功能
    entity
- 如果业务复杂，我们可以划分多个模块
    auth 鉴权，颁发 token，从 user 模块剥离出来
    permission 有路由守卫，从 user 模块剥离出来
- 依赖注入 模块间的相互调用

## 基于角色的权限管理

- user
- role
- permission
- role_permission
- user_permission

基于角色做权限管理，将权限和用户解耦，角色绑定权限，方便批量管控权限。

- 权限表 kh_permission
    id & parent_id 树状结构 用于多级权限展示
    sort 排序

- 既可以基于角色分配权限，也可以基于用户分配权限（谨慎使用）

## team 模块

- team.entity.ts
- team-member.entity.ts

把公司的组织架构搭建起来了。
