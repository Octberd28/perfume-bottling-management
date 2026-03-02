-- Query for Browse Customers functionality (SELECT)
-- Retrieves all customer records to populate the browse_customers.html table.
SELECT customerID, companyName, contactName, email, phoneNumber
FROM Customers;

-- Query for Add Customer functionality (INSERT)
-- Inserts a new brand client using data from the add_customer.html form.
INSERT INTO Customers (companyName, contactName, email, phoneNumber)
VALUES (:companyNameInput, :contactNameInput, :emailInput, :phoneNumberInput);

-- Query for Update Customer functionality (UPDATE)
-- Updates specific fields for an existing customer based on the customerID.
UPDATE Customers
SET companyName = :companyNameInput,
    contactName = :contactNameInput,
    email = :emailInput,
    phoneNumber = :phoneNumberInput
WHERE customerID = :customerID_from_update_form;

-- Query for Delete Customer functionality (DELETE)
-- Removes a customer record.
-- Note: Ensure your DDL uses ON DELETE CASCADE if you want associated Sales Orders to be removed as well.
DELETE FROM Customers
WHERE customerID = :customerID_selected_from_browse_page;

-- Browse Inventory
SELECT inventoryID, materialName, materialType, quantityAvailable, unitOfMeasure
FROM Inventory;

-- Add Material
INSERT INTO Inventory (materialName, materialType, quantityAvailable, unitOfMeasure)
VALUES (:materialNameInput, :materialTypeInput, :quantityAvailableInput, :unitOfMeasureInput);

-- Update Material
UPDATE Inventory
SET materialName = :materialNameInput,
    materialType = :materialTypeInput,
    quantityAvailable = :quantityAvailableInput,
    unitOfMeasure = :unitOfMeasureInput
WHERE inventoryID = :inventoryID_from_form;

-- Delete Material
DELETE FROM Inventory WHERE inventoryID = :inventoryID_selected;

-- Browse ProductMaterials (JOIN to show names instead of IDs)
SELECT pm.productMaterialID, p.productName, i.materialName, pm.quantityRequired
FROM ProductMaterials pm
         JOIN Products p ON pm.productID = p.productID
         JOIN Inventory i ON pm.inventoryID = i.inventoryID;

-- Add ProductMaterial
INSERT INTO ProductMaterials (productID, inventoryID, quantityRequired)
VALUES (:productID_from_dropdown, :inventoryID_from_dropdown, :quantityRequiredInput);

-- Update ProductMaterial
UPDATE ProductMaterials
SET productID = :productID_from_dropdown,
    inventoryID = :inventoryID_from_dropdown,
    quantityRequired = :quantityRequiredInput
WHERE productMaterialID = :productMaterialID_from_form;

-- Delete ProductMaterial
DELETE FROM ProductMaterials WHERE productMaterialID = :productMaterialID_selected;

-- Browse Products
SELECT productID, productName, productType, unitSizeML
FROM Products;

-- Add Product
INSERT INTO Products (productName, productType, unitSizeML)
VALUES (:productNameInput, :productTypeInput, :unitSizeMLInput);

-- Update Product
UPDATE Products
SET productName = :productNameInput,
    productType = :productTypeInput,
    unitSizeML = :unitSizeMLInput
WHERE productID = :productID_from_form;

-- Delete Product
DELETE FROM Products WHERE productID = :productID_selected;

-- Browse order_products (JOIN to show Product names)
SELECT sop.salesOrderProductsID, sop.salesOrderID, p.productName, sop.quantity
FROM SalesOrderProducts sop
         JOIN Products p ON sop.productID = p.productID;

-- Add Item to Sales Order
INSERT INTO SalesOrderProducts (salesOrderID, productID, quantity)
VALUES (:salesOrderID_from_dropdown, :productID_from_dropdown, :quantityInput);

-- Update Item Quantity in Sales Order
UPDATE SalesOrderProducts
SET productID = :productID_from_dropdown,
    quantity = :quantityInput
WHERE salesOrderProductsID = :salesOrderProductsID_from_form;

-- Remove Item from Sales Order
DELETE FROM SalesOrderProducts
WHERE salesOrderProductsID = :salesOrderProductsID_selected;

-- Browse Sales Orders (JOIN with Customers to show brand name)
SELECT so.salesOrderID, so.orderDate, so.status, c.companyName
FROM SalesOrders so
         JOIN Customers c ON so.customerID = c.customerID;

-- Create New Sales Order
INSERT INTO SalesOrders (orderDate, status, customerID)
VALUES (:orderDateInput, :statusInput, :customerID_from_dropdown);

-- Update Sales Order (Change status or date)
UPDATE SalesOrders
SET orderDate = :orderDateInput,
    status = :statusInput,
    customerID = :customerID_from_dropdown
WHERE salesOrderID = :salesOrderID_from_form;

-- Delete Sales Order
DELETE FROM SalesOrders
WHERE salesOrderID = :salesOrderID_selected;