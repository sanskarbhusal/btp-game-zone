-- Create Users table
CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50)  UNIQUE,
    Email VARCHAR(100) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    Gender ENUM('male', 'female', 'others'),
    DateOfBirth DATE,
    CreatedAt TIMESTAMP DEFAULT NOT NULL CURRENT_TIMESTAMP,
    UpdatedAt TIMESTAMP DEFAULT NOT NULL CURRENT_TIMESTAMP
);

-- Create RefreshTokens table
CREATE TABLE RefreshTokens (
    TokenID SERIAL PRIMARY KEY,
    TokenHash VARCHAR(255) NOT NULL,
    isExpires boolean NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UserID INT NOT NULL,
    FOREIGN KEY (UserID) REFERENCES Users(UserID)
);