FROM node:20-alpine

WORKDIR /app

# Copy dependency files first for layer caching
COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
