import bcrypt from "bcrypt";
import pool from "../../config/db.js";
import supertest from "supertest";
import app from "../../app.js";
import jwt from "jsonwebtoken";
import { usersInDb } from "../../helpers/testHelper.js";

const api = supertest(app);

let userAuth = {};
let unauthorizedUserAuth = {};

beforeEach(async () => {
  await pool.query("DELETE FROM users");

  // Create a test user
  const hashedPassword = await bcrypt.hash("secretpass", 1);
  await pool.query(
    `INSERT INTO users(username, email, password_hash)
     VALUES($1, $2, $3)`,
    ["testuser", "test.user@bajratechnologies.com", hashedPassword],
  );

  // Create another test user
  await pool.query(
    `INSERT INTO users(username, email, password_hash)
     VALUES($1, $2, $3)`,
    ["testuser2", "test.user2@bajratechnologies.com", hashedPassword],
  );

  // Login and store token
  const userLogin = await api.post("/api/auth/login").send({
    email: "test.user@bajratechnologies.com",
    password: "secretpass",
  });

  userAuth.token = userLogin.body.token;
  userAuth.id = jwt.decode(userAuth.token).id;

  // For unauthorized token
  const unauthorizedUserLogin = await api.post("/api/auth/login").send({
    email: "test.user2@bajratechnologies.com",
    password: "secretpass",
  });

  unauthorizedUserAuth.token = unauthorizedUserLogin.body.token;
  unauthorizedUserAuth.id = jwt.decode(unauthorizedUserAuth.token).id;
});

// Clean after all tests
afterAll(async () => {
  await pool.query("DELETE FROM users");
  await pool.end();
});

describe("/api/user/:id", () => {
  it("should update a user if user is authorized", async () => {
    const usersAtStart = await usersInDb();
    const { id } = usersAtStart[0];

    const response = await api
      .put(`/api/user/${id}`)
      .set("auth-token", userAuth.token)
      .send({
        username: "newusername",
        gender: "male",
        date_of_birth: "1989-12-31T18:15:00.000Z",
        id: userAuth.id,
      })
      .expect(200);

    expect(response.body).toHaveProperty("username", "newusername");
    expect(response.body).toHaveProperty("gender", "male");
    expect(response.body).toHaveProperty(
      "date_of_birth",
      "1989-12-30T18:15:00.000Z",
    );
  });

  it("should return error if token is missing", async () => {
    const usersAtStart = await usersInDb();
    const { id } = usersAtStart[0];

    const response = await api
      .put(`/api/user/${id}`)
      .send({
        username: "newusername",
        gender: "male",
        date_of_birth: "1989-12-31",
        id: userAuth.id,
      })
      .expect(401);

    expect(response.body).toHaveProperty("message", "Token missing");
  });

  it("should return error user is unauthorized", async () => {
    const usersAtStart = await usersInDb();
    const { id } = usersAtStart[0];

    const response = await api
      .put(`/api/user/${id}`)
      .set("auth-token", unauthorizedUserAuth.token)
      .send({
        username: "newusername",
        gender: "male",
        date_of_birth: "1989-12-31",
        id: userAuth.id,
      })
      .expect(401);

    expect(response.body).toHaveProperty("message", "Unauthorized");
  });
});
