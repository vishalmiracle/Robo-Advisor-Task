import 'reflect-metadata'; // needed for decorators, if using TypeORM or similar
import { app } from './app';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';

// ✅ Swagger setup
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ✅ Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
});
