import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Polls API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('App Controller', () => {
    it('/ (GET)', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Hello World!');
    });
  });

  describe('Polls API', () => {
    let createdPollId: string;

    describe('POST /polls', () => {
      it('should create a poll successfully', () => {
        return request(app.getHttpServer())
          .post('/polls')
          .send({
            name: 'Favorite Programming Language',
            options: ['JavaScript', 'TypeScript', 'Python', 'Java'],
          })
          .expect(201)
          .expect((res) => {
            expect(res.body).toHaveProperty('message', 'Poll created');
            expect(res.body).toHaveProperty('pollId');
            expect(typeof res.body.pollId).toBe('string');
            createdPollId = res.body.pollId;
          });
      });

      it('should fail with invalid data - empty name', () => {
        return request(app.getHttpServer())
          .post('/polls')
          .send({
            name: '',
            options: ['Option 1', 'Option 2'],
          })
          .expect(400);
      });

      it('should fail with invalid data - too few options', () => {
        return request(app.getHttpServer())
          .post('/polls')
          .send({
            name: 'Test Poll',
            options: ['Only One Option'],
          })
          .expect(400);
      });

      it('should fail with invalid data - no options array', () => {
        return request(app.getHttpServer())
          .post('/polls')
          .send({
            name: 'Test Poll',
            options: 'not an array',
          })
          .expect(400);
      });

      it('should create poll with minimum valid options', () => {
        return request(app.getHttpServer())
          .post('/polls')
          .send({
            name: 'Yes/No Poll',
            options: ['Yes', 'No'],
          })
          .expect(201)
          .expect((res) => {
            expect(res.body).toHaveProperty('message', 'Poll created');
            expect(res.body).toHaveProperty('pollId');
          });
      });
    });

    describe('GET /polls/:id', () => {
      it('should get the default poll', () => {
        return request(app.getHttpServer())
          .get('/polls/1')
          .expect(200)
          .expect((res) => {
            expect(res.body).toHaveProperty('id', '1');
            expect(res.body).toHaveProperty('name', 'favorite frontend framework?');
            expect(res.body).toHaveProperty('options');
            expect(res.body).toHaveProperty('createdAt');
            expect(res.body).toHaveProperty('ended', false);
            expect(Array.isArray(res.body.options)).toBe(true);
            expect(res.body.options.length).toBe(3);
          });
      });

      it('should return 404 for non-existent poll', () => {
        return request(app.getHttpServer())
          .get('/polls/non-existent-id')
          .expect(404);
      });

      it('should get a created poll', async () => {
        // First create a poll
        const createResponse = await request(app.getHttpServer())
          .post('/polls')
          .send({
            name: 'Test Poll for GET',
            options: ['A', 'B', 'C'],
          })
          .expect(201);

        const pollId = createResponse.body.pollId;

        // Then get it
        return request(app.getHttpServer())
          .get(`/polls/${pollId}`)
          .expect(200)
          .expect((res) => {
            expect(res.body).toHaveProperty('id', pollId);
            expect(res.body).toHaveProperty('name', 'Test Poll for GET');
            expect(res.body).toHaveProperty('options');
            expect(res.body.options).toEqual([
              { option: 'A', votes: 0 },
              { option: 'B', votes: 0 },
              { option: 'C', votes: 0 },
            ]);
            expect(res.body).toHaveProperty('ended', false);
          });
      });
    });

    describe('POST /polls/:id/vote', () => {
      it('should vote on default poll successfully', () => {
        return request(app.getHttpServer())
          .post('/polls/1/vote')
          .send({
            option: 'React',
          })
          .expect(201)
          .expect((res) => {
            expect(res.body).toHaveProperty('message', 'Vote registered');
          });
      });

      it('should increment vote count', async () => {
        // First check initial state
        const initialResponse = await request(app.getHttpServer())
          .get('/polls/1')
          .expect(200);

        const initialReactVotes = initialResponse.body.options.find(
          (opt: any) => opt.option === 'React'
        ).votes;

        // Vote
        await request(app.getHttpServer())
          .post('/polls/1/vote')
          .send({ option: 'React' })
          .expect(201);

        // Check vote was recorded
        const afterResponse = await request(app.getHttpServer())
          .get('/polls/1')
          .expect(200);

        const afterReactVotes = afterResponse.body.options.find(
          (opt: any) => opt.option === 'React'
        ).votes;

        expect(afterReactVotes).toBe(initialReactVotes + 1);
      });

      it('should fail when voting on non-existent poll', () => {
        return request(app.getHttpServer())
          .post('/polls/non-existent-id/vote')
          .send({
            option: 'Some Option',
          })
          .expect(404);
      });

      it('should fail with invalid option', () => {
        return request(app.getHttpServer())
          .post('/polls/1/vote')
          .send({
            option: 'Invalid Option',
          })
          .expect(400);
      });

      it('should fail with empty option', () => {
        return request(app.getHttpServer())
          .post('/polls/1/vote')
          .send({
            option: '',
          })
          .expect(400);
      });

      it('should handle multiple votes on different options', async () => {
        // Create a new poll for this test
        const createResponse = await request(app.getHttpServer())
          .post('/polls')
          .send({
            name: 'Multi Vote Test',
            options: ['X', 'Y', 'Z'],
          })
          .expect(201);

        const pollId = createResponse.body.pollId;

        // Vote multiple times
        await request(app.getHttpServer())
          .post(`/polls/${pollId}/vote`)
          .send({ option: 'X' })
          .expect(201);

        await request(app.getHttpServer())
          .post(`/polls/${pollId}/vote`)
          .send({ option: 'Y' })
          .expect(201);

        await request(app.getHttpServer())
          .post(`/polls/${pollId}/vote`)
          .send({ option: 'X' })
          .expect(201);

        // Check final state
        const finalResponse = await request(app.getHttpServer())
          .get(`/polls/${pollId}`)
          .expect(200);

        const options = finalResponse.body.options;
        expect(options.find((opt: any) => opt.option === 'X').votes).toBe(2);
        expect(options.find((opt: any) => opt.option === 'Y').votes).toBe(1);
        expect(options.find((opt: any) => opt.option === 'Z').votes).toBe(0);
      });
    });

    describe('Full workflow', () => {
      it('should complete full poll lifecycle', async () => {
        // 1. Create poll
        const createResponse = await request(app.getHttpServer())
          .post('/polls')
          .send({
            name: 'Full Workflow Test',
            options: ['Option A', 'Option B'],
          })
          .expect(201);

        const pollId = createResponse.body.pollId;

        // 2. Get poll and verify initial state
        let pollResponse = await request(app.getHttpServer())
          .get(`/polls/${pollId}`)
          .expect(200);

        expect(pollResponse.body.options[0].votes).toBe(0);
        expect(pollResponse.body.options[1].votes).toBe(0);

        // 3. Vote multiple times
        await request(app.getHttpServer())
          .post(`/polls/${pollId}/vote`)
          .send({ option: 'Option A' })
          .expect(201);

        await request(app.getHttpServer())
          .post(`/polls/${pollId}/vote`)
          .send({ option: 'Option A' })
          .expect(201);

        await request(app.getHttpServer())
          .post(`/polls/${pollId}/vote`)
          .send({ option: 'Option B' })
          .expect(201);

        // 4. Verify final state
        pollResponse = await request(app.getHttpServer())
          .get(`/polls/${pollId}`)
          .expect(200);

        expect(pollResponse.body.options[0].votes).toBe(2); // Option A
        expect(pollResponse.body.options[1].votes).toBe(1); // Option B
      });
    });
  });
});
