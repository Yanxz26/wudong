# 乌东文旅「住模块」系统产物

贵州苗寨民宿预订平台 — 住宿模块全栈实现

## 项目结构

```
wudong-group3/
├── backend-homestay/       # 后端API服务 (Midway.js + TypeORM + MySQL + Redis)
├── miniprogram-homestay/   # 微信小程序 (原生TS + Vant Weapp)
├── web-customer-homestay/  # PC游客Web端 (React 18 + Ant Design 5)
├── admin-homestay/         # 管理后台 (React 18 + Ant Design Pro)
└── README.md               # 本文件
```

## 技术栈

| 端 | 技术栈 | 端口 |
|----|--------|------|
| 后端 | Midway.js v3 + TypeORM + MySQL8 + Redis6 | 3000 |
| 微信小程序 | 原生TS + Vant Weapp | - |
| PC游客Web | React18 + Vite + Ant Design5 | 5173 |
| 管理后台 | React18 + Vite + Ant Design Pro | 5174 |

## 快速启动
### doker一键启动
或者
### 1. 后端服务
```bash
cd backend-homestay
npm install
# 确保 MySQL 和 Redis 已启动
mysql -u root -p < sql/init.sql
npm run dev
```

### 2. PC游客Web端
```bash
cd web-customer-homestay
npm install
npm run dev
```

### 3. 管理后台
```bash
cd admin-homestay
npm install
npm run dev
```

### 4. 微信小程序
使用微信开发者工具打开 `miniprogram-homestay/` 目录

## API接口文档

启动后端后访问: `http://localhost:3000/swagger-ui`

### 核心接口前缀
- 游客接口: `/api/lodging/*`
- 商家接口: `/api/lodging/merchant/*`
- 管理员接口: `/api/lodging/admin/*`
- 内部回调: `/api/lodging/internal/*`

## 数据库核心表
homestay, room-type, room-calendar, homestay-image, homestay-facility, homestay-collect, homestay-review, homestay-checkin-rule

## 统一视觉规范
- 主色: 苗银蓝 `#1F5FA8`
- 辅色: 苗绣橙 `#E85D2F`
- 栅格: 8px 基准
- 卡片圆角: 12px

## 交付物清单
- [x] 后端完整API（含Swagger文档）
- [x] SQL初始化脚本
- [x] 微信小程序8个页面
- [x] PC Web端4个页面组
- [x] 管理后台商家+管理员双角色
- [x] Redis缓存+分布式锁
- [x] CI/CD Docker部署配置


## docker一键启动
![alt text](image-5.png)

## web端
![alt text](image.png)
![alt text](image-1.png)

## 后台管理
![alt text](image-2.png)

## 微信小程序
![alt text](image-3.png)
![alt text](image-4.png)