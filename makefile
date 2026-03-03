BRANCH ?= main

git:
	@BRANCH=$(BRANCH); \
	if git ls-remote --exit-code --heads origin $$BRANCH; then \
		echo "Branch $$BRANCH exists, proceeding..."; \
	else \
		echo "Branch $$BRANCH does not exist, defaulting to 'main'"; \
		BRANCH=main; \
	fi; \
	git reset --hard origin/$$BRANCH; \
	git fetch; \
	git checkout $$BRANCH; \
	git pull origin $$BRANCH; \
	git status

deploy-start:
	rsync -a production-space/views/deploy/ dist/
	make git
	bun install --ignore-scripts

deploy-end:
	rsync -a build/ dist

deploy:
	make deploy-start
	bun run build
	make deploy-end

help:
	@echo "📱 КОМАНДЫ СБОРКИ КЛИЕНТА:"
	@echo "make deploy-start                     — Подтягивает указанную ветку, устанавливает зависимости"
	@echo "make deploy-end                       — Переносит собранные файлы из build/ в dist/"
	@echo "make deploy                           — Полная сборка клиента: подготовка → сборка → копирование"
	@echo ""

	@echo "⚙️  ПЕРЕМЕННЫЕ (КЛИЕНТ):"
	@echo "BRANCH=...           — указывает ветку Git (по умолчанию: main)"
	@echo ""

	@echo "📄 ОПИСАНИЕ ЦЕЛЕЙ:"
	@echo "- git:                                — переключается на указанную ветку или main, если ветки нет"
	@echo "- deploy-start:                        — копирует шаблоны из production-space, обновляет репозиторий"
	@echo "                                        и устанавливает зависимости через bun install"
	@echo "- deploy-end:                          — копирует результат сборки (build/) в финальную папку dist/"
	@echo "- deploy:                              — объединяет deploy-start → bun run build → deploy-end"
	@echo ""