-- #############################
-- CREATE Customer
-- #############################
DROP PROCEDURE IF EXISTS sp_CreateCustomer;

DELIMITER //
CREATE PROCEDURE sp_CreateCustomer(
    IN p_company VARCHAR(255), 
    IN p_contact VARCHAR(255), 
    IN p_email VARCHAR(255), 
    IN p_phone VARCHAR(15),
    OUT p_id INT
)
BEGIN
    INSERT INTO Customers (companyName, contactName, email, phoneNumber) 
    VALUES (p_company, p_contact, p_email, p_phone);

    SET p_id = LAST_INSERT_ID();
END //
DELIMITER ;