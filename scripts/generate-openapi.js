const fs = require('fs');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const pkg = require(path.join(__dirname, '..', 'package.json'));

// Build a minimal swagger definition without importing TS config
const swaggerDef = {
  openapi: '3.0.0',
  info: {
    title: `${pkg.name} API documentation`,
    version: pkg.version || '1.0.0',
    license: { name: 'MIT', url: pkg.repository }
  },
  servers: [{ url: 'http://localhost:3000/v1' }]
};

const specs = swaggerJsdoc({
  definition: swaggerDef,
  apis: [
    path.join('src', 'docs', '*.yml'),
    path.join('src', 'routes', 'v1', '*.ts')
  ]
});

const outFile = path.join(__dirname, '..', 'src', 'docs', 'openapi.json');
fs.writeFileSync(outFile, JSON.stringify(specs, null, 2));
console.log('Wrote', outFile, 'with', Object.keys(specs.paths || {}).length, 'paths');
