const { HealthController } = require('../dist/app.module.js');

describe('health endpoint', () => {
  it('reports the API is running', () => {
    expect(new HealthController().check()).toEqual({ status: 'ok' });
  });
});
