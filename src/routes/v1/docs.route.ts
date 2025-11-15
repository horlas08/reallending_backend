import express from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import swaggerDefinition from '../../docs/swaggerDef';

const router = express.Router();

router.use('/', swaggerUi.serve);
router.get('/', (_req, res) => {
  const specs = swaggerJsdoc({
    definition: swaggerDefinition as any,
    apis: ['src/docs/*.yml', 'src/routes/v1/*.ts']
  });
  res.send(swaggerUi.generateHTML(specs, { explorer: true }));
});

router.get('/json', (_req, res) => {
  const specs = swaggerJsdoc({
    definition: swaggerDefinition as any,
    apis: ['src/docs/*.yml', 'src/routes/v1/*.ts']
  });
  res.json(specs);
});

export default router;
