# ---------- Build Stage ----------
FROM node:22-alpine AS build

WORKDIR /app

RUN npm install -g bun

# Отключаем prepare / postinstall в CI
ENV CI=1

COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

ARG ENV_FILE=.env.production
ARG SHOW_LOGIN_FIELD=false
ARG SOURCE_COMMIT
COPY . .
COPY ${ENV_FILE} ./.env.production

RUN SOURCE_COMMIT=${SOURCE_COMMIT} VITE_AUTH_SHOW_LOGIN_FIELD=${SHOW_LOGIN_FIELD} bun run build

# ---------- Production Stage ----------
FROM nginx:stable-alpine AS production

# По умолчанию production-клиент работает со стендом. Локальные установки
# переопределяют адрес через BACKEND_UPSTREAM при запуске контейнера.
ENV BACKEND_UPSTREAM=https://sp-dev-server.pksep.ru

# Официальный entrypoint nginx подставляет переменные окружения из templates.
RUN sed -i '/^user[[:space:]]/d; s#^[[:space:]]*pid[[:space:]].*;#pid /tmp/nginx.pid;#' /etc/nginx/nginx.conf && \
    chown -R nginx:nginx /etc/nginx/conf.d /var/cache/nginx /usr/share/nginx/html

COPY --chown=nginx:nginx nginx.conf /etc/nginx/templates/default.conf.template

# Копируем билд из предыдущего контейнера
COPY --chown=nginx:nginx --from=build /app/build /usr/share/nginx/html

EXPOSE 8080

USER nginx

CMD ["nginx", "-g", "daemon off;"]
