import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LBP API',
      version: '1.0.0',
      description: 'API documentation for LBP',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
  },
  apis: ['./swagger.yaml'], // Path to the API docs
};

const swaggerSpec = swaggerJsDoc({
  encoding: 'utf-8',
  failOnErrors: true,
  verbose: true,
  format: 'json',
  swaggerDefinition: options.definition,
  definition: options.definition,
  apis: options.apis,
});

export const setupSwagger = (app: Express) => {
  const apiPrefix = process.env.API_PREFIX || 'api/v1';
  app.use(
    `/${apiPrefix}/api-docs`,
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
  );
};

export { swaggerUi };
