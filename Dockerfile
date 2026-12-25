FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY server.mjs ./
COPY pipeline ./pipeline
COPY public ./public
COPY data ./data

ENV NODE_ENV=production
ENV SERVER_PORT=3080
ENV ENABLE_INTERNAL_CRON=true
ENV CRON_HOURS_AST=4,12
ENV TZ=Asia/Riyadh

EXPOSE 3080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3080/api/overview').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.mjs"]
