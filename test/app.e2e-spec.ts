import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { App } from 'supertest/types';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

interface SearchBody {
  data: { id: string; name: string; address: string }[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

describe('Facility Search API (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health -> 200', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body).toMatchObject({ status: 'ok' });
  });

  it('GET /facilities without a token -> 401', () => {
    return request(app.getHttpServer()).get('/facilities').expect(401);
  });

  it('POST /auth/login -> token', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'awmtrg21@gmail.com', password: 'secret' })
      .expect(200);
    token = (res.body as { token: string }).token;
    expect(typeof token).toBe('string');
  });

  it('POST /auth/login with the mock failure password -> 401', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'awmtrg21@gmail.com', password: 'error' })
      .expect(401);
  });

  it('POST /auth/login with an invalid body -> 400', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'not-an-email' })
      .expect(400);
  });

  it('GET /facilities?search=City with a token -> 200 incl. City Fitness Central', async () => {
    const res = await request(app.getHttpServer())
      .get('/facilities')
      .query({ search: 'City' })
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const body = res.body as SearchBody;
    expect(body.data.map((f) => f.name)).toContain('City Fitness Central');
    expect(body.meta.page).toBe(1);
  });

  it('GET /facilities with amenities + pagination params', async () => {
    const res = await request(app.getHttpServer())
      .get('/facilities')
      .query({ amenities: 'Pool,Sauna', page: 2, limit: 5 })
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const body = res.body as SearchBody;
    expect(body.data).toHaveLength(5);
    expect(body.meta).toMatchObject({ page: 2, limit: 5 });
  });

  it('GET /facilities with an invalid page -> 400', () => {
    return request(app.getHttpServer())
      .get('/facilities')
      .query({ page: 0 })
      .set('Authorization', `Bearer ${token}`)
      .expect(400);
  });

  it('GET /facilities/:id -> 200 with full details', async () => {
    const res = await request(app.getHttpServer())
      .get('/facilities/facility-001')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toMatchObject({
      id: 'facility-001',
      name: 'City Fitness Central',
      location: { latitude: -33.8703, longitude: 151.208 },
    });
  });

  it('GET /facilities/:id with an unknown id -> 404', () => {
    return request(app.getHttpServer())
      .get('/facilities/does-not-exist')
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });
});
