-- #############################
-- UPDATE customers
-- #############################
DROP PROCEDURE IF EXISTS sp_UpdateCustomer;

DELIMITER //
CREATE PROCEDURE sp_UpdateCustomer(
    IN p_id INT, 
    IN p_company VARCHAR(255), 
    IN p_contact VARCHAR(255), 
    IN p_email VARCHAR(255), 
    IN p_phone VARCHAR(15))


BEGIN
    UPDATE Customers SET companyName = p_company, contactName = p_contact, email = p_email, phoneNumber = p_phone WHERE customerID = p_id;
END //
DELIMITER ;

