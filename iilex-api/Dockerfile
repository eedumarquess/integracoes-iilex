FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

EXPOSE 9700

# Comando para iniciar a aplicação
CMD ["npm", "run", "start:prod"]