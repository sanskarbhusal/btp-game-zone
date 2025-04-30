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
});
