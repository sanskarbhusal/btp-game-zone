-- Create ENUM type for gender
CREATE TYPE gender_type AS ENUM ('male', 'female', 'others');

-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,                           
    username VARCHAR(50) UNIQUE,                     
    email VARCHAR(100) NOT NULL UNIQUE,              
    password_hash VARCHAR(255) NOT NULL,             
    gender gender_type,                           
    date_of_birth DATE,                              
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP   
);

-- Create refresh_tokens table
CREATE TABLE reset_tokens (
    id SERIAL PRIMARY KEY NOT NULL,
    email CHARACTER VARYING NOT NULL,                  
    token CHARACTER VARYING NOT NULL,                
    is_used BOOLEAN DEFAULT FALSE NOT NULL,                      
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,   
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITHOUT TIME ZONE    
);

-- Categories
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Stacks
CREATE TABLE stacks (
    id SERIAL PRIMARY KEY,
    stack_name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Batches
CREATE TABLE batches (
    id SERIAL PRIMARY KEY,
    batch_name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Developers
CREATE TABLE developers (
    id SERIAL PRIMARY KEY,
    developer_name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Tags
CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    tag_name VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Games
CREATE TABLE games (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    release_date DATE,
    play_count INT DEFAULT 0,
    description TEXT,
    image_url TEXT,
    game_control TEXT,
    batch_id INT,
    developer_id INT,
    stack_id INT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_batch FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL,
    CONSTRAINT fk_dev FOREIGN KEY (developer_id) REFERENCES developers(id) ON DELETE SET NULL,
    CONSTRAINT fk_stack FOREIGN KEY (stack_id) REFERENCES stacks(id) ON DELETE SET NULL
);

-- GameTags (Many-to-Many between games and tags)
CREATE TABLE game_tags (
    game_id INT NOT NULL,
    tag_id INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (game_id, tag_id),
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- Favorites (User Favorites)
CREATE TABLE favorites (
    game_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (game_id, user_id),
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- GameCategories (Many-to-Many between games and categories)
CREATE TABLE game_categories (
    game_id INT NOT NULL,
    category_id INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (game_id, category_id),
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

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
