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
CREATE TABLE refresh_tokens (
    token_id SERIAL PRIMARY KEY,                    
    token_hash VARCHAR(255) NOT NULL,                
    is_expired BOOLEAN DEFAULT FALSE NOT NULL,                      
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,   
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  
    user_id INT NOT NULL,                            
    FOREIGN KEY (user_id) REFERENCES users(id)      
);
