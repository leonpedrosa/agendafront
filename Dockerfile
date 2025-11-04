# docker build -t agenda-front .
FROM node:20.19.0-bullseye as build-stage
WORKDIR /app
RUN yarn global add @quasar/cli
COPY . .
COPY .env.production .env
RUN yarn && quasar build
FROM nginx:stable-alpine as production-stage
COPY --from=build-stage /app/dist/spa /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
