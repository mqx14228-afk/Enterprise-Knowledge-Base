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
