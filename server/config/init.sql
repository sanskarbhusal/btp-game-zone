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
    expires_at TIMESTAMP WITHOUT TIME ZONE,      
);
