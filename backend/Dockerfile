FROM node:current-alpine3.21

WORKDIR /usr/src/app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production || npm install

# Copy source
COPY . .

ENV PORT=4000

EXPOSE 4000

CMD [ "node", "index.js" ]
