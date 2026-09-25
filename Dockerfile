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

# По умолчанию production-клиент работает со стендом. Локальные установки
# переопределяют адрес через BACKEND_UPSTREAM при запуске контейнера.
ENV BACKEND_UPSTREAM=https://sp-dev-server.pksep.ru

# Официальный entrypoint nginx подставляет переменные окружения из templates.
COPY nginx.conf /etc/nginx/templates/default.conf.template

# Копируем билд из предыдущего контейнера
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
