FROM node:22-alpine
WORKDIR /usr/src/app
COPY package.json pnpm-lock.yaml* ./
RUN corepack enable && corepack prepare pnpm@8.10.0 --activate
RUN pnpm install --shamefully-hoist
COPY . .
RUN pnpm exec prisma generate --schema=prisma/schema.prisma
RUN pnpm build
EXPOSE 3001
CMD ["node", "dist/main.js"]
