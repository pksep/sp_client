# ---------- Build Stage ----------
FROM node:22-alpine AS build

WORKDIR /app

RUN npm install -g bun

# Отключаем prepare / postinstall в CI
ENV CI=1

COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

ARG ENV_FILE=.env.production
COPY . .
COPY ${ENV_FILE} ./.env.production

RUN bun run build

# ---------- Production Stage ----------
FROM nginx:stable-alpine AS production

# Удаляем дефолтный конфиг
RUN rm /etc/nginx/conf.d/default.conf

# Кладём свой конфиг Vite SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Копируем билд из предыдущего контейнера
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]