# 构建阶段：编译 Vue 前端
FROM node:24-alpine AS builder
RUN npm install -g pnpm@11.17.0
WORKDIR /app
# 先复制依赖清单，充分利用缓存
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile
# 复制源码
COPY . .
# 同域名部署，接口统一走 /api
ENV VITE_API_BASE_URL=/api
RUN pnpm build

# 运行阶段：nginx 提供静态文件并转发接口
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80