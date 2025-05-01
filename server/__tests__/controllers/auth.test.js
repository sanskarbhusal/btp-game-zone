import supertest from "supertest";
import app from "../../app.js";
import pool from "../../config/db.js";

beforeAll(async () => {
  await pool.query("DELETE FROM users");
});

afterAll(async () => {
  await pool.end();
});

describe("/api/auth/signup", () => {
  it("should create an account for user", async () => {
    const res = await supertest(app).post("/api/auth/signup").send({
      email: "testuser@bajratechnologies.com",
      password: "secretpass",
      username: "testuser",
    });

    expect(res.body).toHaveProperty("token");
    expect(res.statusCode).toBe(201);
  });

  it("should return error if username is taken", async () => {
    const res = await supertest(app).post("/api/auth/signup").send({
      email: "testuser123@bajratechnologies.com",
      password: "secretpass",
      username: "testuser",
    });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("message", "username taken already");
    expect(res.body).toHaveProperty("status", "error");
  });

  it("should return error if email is taken", async () => {
    const res = await supertest(app).post("/api/auth/signup").send({
      email: "testuser@bajratechnologies.com",
      password: "secretpass",
      username: "testuser123",
    });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("message", "email taken already");
    expect(res.body).toHaveProperty("status", "error");
  });

  it("should return error if email is not validated", async () => {
    const res = await supertest(app).post("/api/auth/signup").send({
      email: "testuser@bajratech.com",
      password: "secretpass",
      username: "testuser123",
    });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("message", "Input validation error");
    expect(res.body).toHaveProperty("status", "error");
  });

  it("should return error if password is not validated", async () => {
    const res = await supertest(app).post("/api/auth/signup").send({
      email: "testuser123@bajratechnologies.com",
      password: "pass",
      username: "testuser123",
    });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("message", "Input validation error");
    expect(res.body).toHaveProperty("status", "error");
  });
});

describe("/api/auth/login", () => {
  beforeEach(async () => {
    await supertest(app).post("/api/auth/signup").send({
      email: "testuser@bajratechnologies.com",
      password: "secretpass",
      username: "testuser",
    });
  });

  it("should login a user", async () => {
    const res = await supertest(app).post("/api/auth/login").send({ 
      email: "testuser@bajratechnologies.com",
      password: "secretpass" 
    });

    expect(res.body).toHaveProperty("token");
    expect(res.body).toHaveProperty("user");
    expect(res.header).toHaveProperty("auth-token");
    expect(res.header).toHaveProperty("set-cookie");
    expect(res.statusCode).toBe(200);
  });

  it("should login a user", async () => {
    const res = await supertest(app).post("/api/auth/login").send({ 
      email: "testuser@bajratechnologies.com",
      password: "secretpass" 
    });

    expect(res.body).toHaveProperty("token");
    expect(res.body).toHaveProperty("user");
    expect(res.header).toHaveProperty("auth-token");
    expect(res.header).toHaveProperty("set-cookie");
    expect(res.statusCode).toBe(200);
  });

  it("should return error if invalid credentials is entered", async () => {
    const res = await supertest(app)
      .post("/api/auth/login")
      .send({ email: "testuser@bajratechnologies.com", password: "secretpass1" })
      .expect(401);

    expect(res.body).toHaveProperty("status", "error");
    expect(res.body).toHaveProperty("message", "Invalid credentials");
  });
});
