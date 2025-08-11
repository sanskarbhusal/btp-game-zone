-- Create ENUM type for gender
CREATE TYPE gender_type AS ENUM ('male', 'female', 'others');

-- Create users table
-- Users streak is maintained from favorite table need to calculate 
-- if the users latest play (last_played column) time is under 
-- day apart if yes increase by 1 if not reset to 1
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    gender gender_type,
    date_of_birth DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    google_id VARCHAR(255) UNIQUE,
    profile_picture BYTEA, 
    profile_picture_type VARCHAR(50),
    streak INT DEFAULT 1,
    CONSTRAINT auth_check CHECK (
        (password_hash IS NOT NULL) OR
        (google_id IS NOT NULL)
    )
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
    game_slug VARCHAR NOT NULL UNIQUE,
    game_url TEXT NOT NULL UNIQUE,
    is_fullscreen BOOLEAN DEFAULT TRUE,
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
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- Favorites (User Favorites)
CREATE TABLE favorites (
    game_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    last_played TIMESTAMPTZ,
    is_fav BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (game_id, user_id),
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- GameCategories (Many-to-Many between games and categories)
CREATE TABLE game_categories (
    game_id INT NOT NULL,
    category_id INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (game_id, category_id),
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);


CREATE TABLE game_config (
    id SERIAL PRIMARY KEY,
    path VARCHAR(500) NOT NULL,
    game_id INT,
    CONSTRAINT fk_game FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE game_scores (
    id SERIAL PRIMARY KEY,
    game_id INT NOT NULL,
    user_id INT NOT NULL,
    score INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_game_score_game FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_game_score_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
