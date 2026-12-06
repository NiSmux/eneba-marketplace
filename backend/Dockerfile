# Production image for Render (build context = the backend/ folder).
FROM php:8.4-cli-bookworm

# pdo_pgsql talks to Postgres (Neon); the installer script handles the system libraries.
COPY --from=ghcr.io/mlocati/php-extension-installer:latest /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions pdo_pgsql intl zip opcache

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

WORKDIR /app

# Dependencies first, so this layer is cached until composer.lock changes.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY . .
RUN composer install --no-dev --optimize-autoloader --prefer-dist --no-interaction \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chmod -R 777 storage bootstrap/cache

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    PHP_CLI_SERVER_WORKERS=4

# Render sets $PORT. On every start: cache config/routes, apply migrations, optionally seed
# (set RUN_SEED=true once for the first deploy, then remove it), then serve.
CMD ["sh", "-c", "php artisan config:cache && php artisan route:cache && php artisan migrate --force && if [ \"$RUN_SEED\" = \"true\" ]; then php artisan db:seed --force; fi && exec php artisan serve --host=0.0.0.0 --port=${PORT:-10000} --no-reload"]
