-- Insert Users
INSERT INTO users (username, email, password_hash, gender, date_of_birth)
VALUES 
('johndoe', 'john@bajratechnologies.com', 'hashed_password_123', 'male', '1995-05-20'),
('janedoe', 'jane@bajratechnologies.com', 'hashed_password_456', 'female', '1992-11-15');

-- Insert Categories
INSERT INTO categories (category_name) VALUES
('Arcade'), ('Puzzle'), ('Action'), ('Adventure');

-- Insert Stacks
INSERT INTO stacks (stack_name) VALUES
('JavaScript'), ('Ruby on Rails'), ('Unity'), ('Unreal Engine');

-- Insert Batches
INSERT INTO batches (batch_name) VALUES
('Batch Alpha'), ('Batch Beta');

-- Insert Developers
INSERT INTO developers (developer_name) VALUES
('Dev Studio A'), ('Indie Creators');

-- Insert Tags
INSERT INTO tags (tag_name) VALUES
('Multiplayer'), ('2D'), ('Casual'), ('VR');

-- Insert Games
INSERT INTO games (title, release_date, play_count, description, image_url, game_control, batch_id, developer_id, stack_id)
VALUES 
('Fruit Catcher', '2024-04-01', 120, 'Catch falling fruits in this fun arcade game.', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIpSySftnJrWILEYAAdl-npvhtC38IpRd2Og&s', 'Arrow keys to move', 1, 1, 2),
('Space Runner', '2024-02-15', 90, 'Run through space and avoid obstacles.', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIpSySftnJrWILEYAAdl-npvhtC38IpRd2Og&s', 'WASD to move', 2, 2, 1);

-- Link Games with Tags
INSERT INTO game_tags (game_id, tag_id) VALUES
(1, 1), (1, 2), (2, 3);

-- Link Games with Categories
INSERT INTO game_categories (game_id, category_id) VALUES
(1, 1), (2, 3);

-- Insert Favorites
INSERT INTO favorites (game_id, user_id) VALUES
(1, 1), (2, 2);
