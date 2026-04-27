USE customer_db;

INSERT INTO country (name) VALUES ('Sri Lanka'), ('India'), ('USA'), ('UK'), ('Australia');

INSERT INTO city (name, country_id) VALUES 
('Colombo', 1), ('Kandy', 1), ('Galle', 1),
('Mumbai', 2), ('Delhi', 2), ('Chennai', 2),
('New York', 3), ('Los Angeles', 3), ('Chicago', 3),
('London', 4), ('Manchester', 4), ('Birmingham', 4),
('Sydney', 5), ('Melbourne', 5), ('Brisbane', 5);
