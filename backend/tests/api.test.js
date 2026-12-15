import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import User from '../src/models/User.js';

let mongoServer;
let userAToken;
let userBToken;
let userAId;
let portfolioAId;
let skillId;
let projectId;

before(async () => {
  process.env.JWT_SECRET = 'test-jwt-secret-key';
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Portfolio SaaS Backend API', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('POST /api/auth/register creates user, hashes password, and initializes portfolio', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alex Rivera',
      username: 'alex-rivera',
      email: 'alex@example.com',
      password: 'Password123',
    });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.username, 'alex-rivera');
    userAToken = res.body.token;
    userAId = res.body.user.id;

    const dbUser = await User.findById(userAId).select('+password');
    assert.notEqual(dbUser.password, 'Password123');
    assert.ok(dbUser.password.startsWith('$2'));
  });

  it('POST /api/auth/register rejects duplicate email or username', async () => {
    const dupEmail = await request(app).post('/api/auth/register').send({
      name: 'Someone Else',
      username: 'someone-else',
      email: 'alex@example.com',
      password: 'Password123',
    });
    assert.equal(dupEmail.status, 409);

    const dupUsername = await request(app).post('/api/auth/register').send({
      name: 'Someone Else',
      username: 'alex-rivera',
      email: 'other@example.com',
      password: 'Password123',
    });
    assert.equal(dupUsername.status, 409);
  });

  it('POST /api/auth/login validates credentials and returns JWT', async () => {
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'alex@example.com',
      password: 'WrongPassword',
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'alex@example.com',
      password: 'Password123',
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.body.token);
  });

  it('GET /api/portfolios/me requires authentication', async () => {
    const unauth = await request(app).get('/api/portfolios/me');
    assert.equal(unauth.status, 401);

    const auth = await request(app)
      .get('/api/portfolios/me')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(auth.status, 200);
    assert.equal(auth.body.portfolio.username, 'alex-rivera');
    portfolioAId = auth.body.portfolio._id;
  });

  it('PUT /api/portfolios/me/profile updates profile, education, and social links', async () => {
    const res = await request(app)
      .put('/api/portfolios/me/profile')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        name: 'Alex Rivera',
        username: 'alex-rivera',
        title: 'Full Stack Developer',
        bio: 'Building fast and accessible web applications.',
        contactEmail: 'hello@alexrivera.dev',
        location: 'Austin, TX',
        profilePhoto: 'https://images.example.com/alex.jpg',
        education: [
          {
            institution: 'State University',
            degree: 'B.S. Computer Science',
            fieldOfStudy: 'Software Engineering',
            startYear: '2018',
            endYear: '2022',
          },
        ],
        socialLinks: {
          github: 'https://github.com/alexrivera',
          linkedin: 'https://linkedin.com/in/alexrivera',
          twitter: 'https://x.com/alexrivera',
          website: 'https://alexrivera.dev',
        },
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.portfolio.title, 'Full Stack Developer');
    assert.equal(res.body.portfolio.education.length, 1);
    assert.equal(res.body.portfolio.socialLinks.github, 'https://github.com/alexrivera');
  });

  it('POST and DELETE /api/portfolios/me/skills manage skills and prevent duplicates', async () => {
    const addRes = await request(app)
      .post('/api/portfolios/me/skills')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ name: 'React', category: 'Frontend' });

    assert.equal(addRes.status, 201);
    assert.equal(addRes.body.skills.length, 1);
    skillId = addRes.body.skills[0]._id;

    const dupRes = await request(app)
      .post('/api/portfolios/me/skills')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ name: 'react', category: 'Frontend' });
    assert.equal(dupRes.status, 409);

    const addSecond = await request(app)
      .post('/api/portfolios/me/skills')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ name: 'Node.js', category: 'Backend' });
    assert.equal(addSecond.status, 201);
    assert.equal(addSecond.body.skills.length, 2);

    const delRes = await request(app)
      .delete(`/api/portfolios/me/skills/${skillId}`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.skills.length, 1);
    assert.equal(delRes.body.skills[0].name, 'Node.js');
  });

  it('POST, PUT, and DELETE /api/portfolios/me/projects manage projects', async () => {
    const createRes = await request(app)
      .post('/api/portfolios/me/projects')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'TaskFlow',
        description: 'Collaborative project tracker.',
        technologies: ['React', 'Express', 'MongoDB'],
        projectLink: 'https://github.com/alexrivera/taskflow',
      });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.projects.length, 1);
    projectId = createRes.body.projects[0]._id;

    const updateRes = await request(app)
      .put(`/api/portfolios/me/projects/${projectId}`)
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'TaskFlow Pro',
        description: 'Updated collaborative project tracker.',
        technologies: 'React, Tailwind CSS, Node.js',
        projectLink: 'https://taskflow.example.com',
      });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.projects[0].title, 'TaskFlow Pro');
    assert.deepEqual(updateRes.body.projects[0].technologies, ['React', 'Tailwind CSS', 'Node.js']);
  });

  it('Enforces strict per-user ownership isolation', async () => {
    const regB = await request(app).post('/api/auth/register').send({
      name: 'Jordan Lee',
      username: 'jordan-lee',
      email: 'jordan@example.com',
      password: 'Password123',
    });
    assert.equal(regB.status, 201);
    userBToken = regB.body.token;

    const delAttempt = await request(app)
      .delete(`/api/portfolios/me/projects/${projectId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(delAttempt.status, 404);

    const editAttempt = await request(app)
      .put(`/api/portfolios/me/projects/${projectId}`)
      .set('Authorization', `Bearer ${userBToken}`)
      .send({
        title: 'Hacked',
        description: 'Should fail',
      });
    assert.equal(editAttempt.status, 404);
  });

  it('GET /api/portfolios/public/:identifier is accessible without auth by username or ID', async () => {
    const byUsername = await request(app).get('/api/portfolios/public/alex-rivera');
    assert.equal(byUsername.status, 200);
    assert.equal(byUsername.body.portfolio.name, 'Alex Rivera');
    assert.equal(byUsername.body.portfolio.projects.length, 1);

    const byId = await request(app).get(`/api/portfolios/public/${portfolioAId}`);
    assert.equal(byId.status, 200);
    assert.equal(byId.body.portfolio.username, 'alex-rivera');

    const missing = await request(app).get('/api/portfolios/public/does-not-exist');
    assert.equal(missing.status, 404);
  });

  it('DELETE /api/portfolios/me/projects/:projectId deletes own project', async () => {
    const delRes = await request(app)
      .delete(`/api/portfolios/me/projects/${projectId}`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.projects.length, 0);
  });
});
