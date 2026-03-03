## License

This project is licensed under the terms of the [SEP_ERP_CLIENT License](./LICENSE_EN.txt).

## Project setup

```
bun install
```

### Compiles and hot-reloads for development

```
bun run serve
```

### Compiles and minifies for production

```
bun run build
```

### Lints and fixes files

```
bun run lint
```

# Code Styles

- Табы = 2 пробела
- css стили пишутся без отступов от ктрая
- Основные страницы в папке **views**
- Компоненты(и страницы которые относятся к странице в **views**) в одноименных папках в папке **components**
- Папка **components** содержит другие компоненты которые часто используются в приложении, например модальные окна, они находятся в корне папки **components**.
- Поочередность наименование методов vue в компонентах
  - props
  - data()
  - watch
  - computed | components - между ними любая очередность
  - любые другие
  - methods
  - mounted
- структура файла в компонентах ВСЕГДА:
  export default () => ({
  port: process.env.PORT || 4527,
  node_env: process.env.NODE_ENV || 'development',
  http: {
  log: {
  host: process.env.HTTP_LOG_HOST || undefined,
  port: process.env.HTTP_LOG_HOST || 4527,
  path: process.env.HTTP_LOG_PATH || undefined
  },
  timeout: process.env.HTTP_TIMEOUT || 60000
  }
  });
  _ html
  _ script \* css
  > Docker используется для запуска в тестовом режиме на проде
  > Проект билдится с помощью make файла и загружается в директорию `/var/www/html` автоматически

## Code Style Git

Правило работы с задачами:
Новая задача в youtrack = новая ветка в репрозитории
ветка должна называться по номеру задачи.

Правило написания коммита: #НазваниеПроекта-НомерЗадачи здесь описываем что мы делали в коде, понятным языком
Например:

```
#SEP-1124 Добавил модальное окно в раздел пользователей
```

Коммит должен относиться к конкретной задаче и выполнять конкретное действие необходимое для выполнения задачи.
Язык написания коммита желательно использовать Английский, но можно Русский

## Docker 

Для запуска проекта в docker необходимо выполнить команду:

```
docker build --progress=plain -t erp_client .
docker run -p 8080:80 erp_client
```

# sp_client
