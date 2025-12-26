-- ALTER users table to only accept date_of_birth before CURRENT_DATE
ALTER TABLE users
ADD CONSTRAINT check_dob_before_today
CHECK (date_of_birth < CURRENT_DATE);

CREATE TABLE game_play_count (
  id SERIAL PRIMARY KEY,
  game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE SET NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  play_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (game_id, user_id)
);