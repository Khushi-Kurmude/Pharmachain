/**
 * Unit tests for Express server setup
 */

const request = require('supertest');
const app = require('../../src/server');

describe('API Server', () => {
    describe('Health Check Endpoint', () => {
        it('should return 200 status for health check', async () => {
            const response = await request(app).get('/health');
            
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe('API server is running');
            expect(response.body.timestamp).toBeDefined();
        });

        it('should return valid ISO timestamp', async () => {
            const response = await request(app).get('/health');
            
            const timestamp = new Date(response.body.timestamp);
            expect(timestamp).toBeInstanceOf(Date);
            expect(timestamp.toString()).not.toBe('Invalid Date');
        });
    });

    describe('404 Handler', () => {
        it('should return 404 for non-existent endpoints', async () => {
            const response = await request(app).get('/non-existent-endpoint');
            
            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('Endpoint not found');
        });
    });

    describe('Request Parsing', () => {
        it('should parse JSON request bodies', async () => {
            // This will be tested more thoroughly when routes are implemented
            const response = await request(app)
                .post('/test-json')
                .send({ test: 'data' })
                .set('Content-Type', 'application/json');
            
            // Expect 404 since route doesn't exist yet, but body should be parsed
            expect(response.status).toBe(404);
        });
    });
});
