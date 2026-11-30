import swaggerJsdoc from 'swagger-jsdoc';

const isProduction = Boolean(process.env.RENDER || process.env.NODE_ENV === 'production');
const renderUrl = process.env.RENDER_EXTERNAL_URL || 'https://ranking-system-onhf.onrender.com';

const servers = isProduction
  ? [
      {
        url: renderUrl,
        description: 'Production Server'
      },
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Local Development'
      }
    ]
  : [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Local Development'
      },
      {
        url: 'https://ranking-system-onhf.onrender.com',
        description: 'Production Server'
      }
    ];

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Ranking System API',
      version: '1.0.0',
      description: 'API documentation for the Ranking System backend service'
    },
    servers,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your Supabase JWT access token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            auth_user_id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Jane Doe' },
            email: { type: 'string', format: 'email', example: 'jane@example.com' },
            is_simulated: { type: 'boolean', example: false },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'Jane Doe' },
            email: { type: 'string', format: 'email', example: 'jane@example.com' },
            password: { type: 'string', minLength: 6, example: 'securePass123' }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'jane@example.com' },
            password: { type: 'string', example: 'securePass123' }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation successful' },
            data: { type: 'object' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' },
            errors: { type: 'array', items: { type: 'object' } }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

export const swaggerSpec = swaggerJsdoc(options);
