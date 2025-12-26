-- ALTER users table to only accept date_of_birth before CURRENT_DATE
ALTER TABLE users
ADD CONSTRAINT check_dob_before_today
CHECK (date_of_birth < CURRENT_DATE);
