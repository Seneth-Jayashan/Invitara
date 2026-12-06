import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';

describe('Invitara API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET / returns service status', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /api/health returns health payload', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('invitara-api');
  });

  it('GET /api/events requires Bearer authentication', () => {
    return request(app.getHttpServer()).get('/api/events').expect(401);
  });

  it('POST /api/auth/webhook rejects missing or invalid secret', () => {
    return request(app.getHttpServer())
      .post('/api/auth/webhook')
      .send({ type: 'INSERT' })
      .expect(401);
  });

  it('POST /api/public/invitations/:slug/rsvp validates DTO strictly', () => {
    return request(app.getHttpServer())
      .post('/api/public/invitations/demo-event/rsvp')
      .send({ fullName: '', rsvpStatus: 'INVALID_CHOICE', unexpectedField: 123 })
      .expect(400);
  });
});
