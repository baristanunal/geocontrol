# Use Node.js 18 as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the TypeScript application
RUN npm run build

# Create logs directory
RUN mkdir -p logs

# Create data directory for SQLite
RUN mkdir -p data

# Expose the application port
EXPOSE 5001

# Create a startup script
RUN echo '#!/bin/sh' > /app/start.sh && \
    echo 'echo "Creating root user..."' >> /app/start.sh && \
    echo 'npm run create-root' >> /app/start.sh && \
    echo 'echo "Starting GeoControl backend server..."' >> /app/start.sh && \
    echo 'npm run start:prod' >> /app/start.sh && \
    chmod +x /app/start.sh

# Run the startup script
CMD ["/app/start.sh"]
