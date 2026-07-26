FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# We need the API URL at build time so the Vite app knows where to fetch data
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# Use a lightweight static file server
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html

# Expose standard port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
