SET FOREIGN_KEY_CHECKS=0;
SET AUTOCOMMIT = 0;

DROP TABLE IF EXISTS SalesOrderProducts;
DROP TABLE IF EXISTS ProductMaterials;
DROP TABLE IF EXISTS SalesOrders;
DROP TABLE IF EXISTS Customers;
DROP TABLE IF EXISTS Products;
DROP TABLE IF EXISTS Inventory;

-- 1. Customers: Stores brand client information
CREATE TABLE Customers (
                           customerID int NOT NULL AUTO_INCREMENT,
                           companyName varchar(100) NOT NULL,
                           contactName varchar(100) NOT NULL,
                           email varchar(100) NOT NULL UNIQUE,
                           phoneNumber varchar(20),
                           PRIMARY KEY (customerID)
) ENGINE=InnoDB;

-- 2. Inventory: Tracks raw materials with decimal precision
CREATE TABLE Inventory (
                           inventoryID int NOT NULL AUTO_INCREMENT,
                           materialName varchar(100) NOT NULL,
                           materialType varchar(50) NOT NULL,
                           quantityAvailable decimal(10,2) NOT NULL,
                           unitOfMeasure varchar(20) NOT NULL,
                           PRIMARY KEY (inventoryID)
) ENGINE=InnoDB;

-- 3. Products: Finished goods specifications
CREATE TABLE Products (
                          productID int NOT NULL AUTO_INCREMENT,
                          productName varchar(100) NOT NULL,
                          productType varchar(50) NOT NULL,
                          unitSizeML int NOT NULL,
                          PRIMARY KEY (productID)
) ENGINE=InnoDB;

-- 4. SalesOrders: Tracks service requests for customers
CREATE TABLE SalesOrders (
                             salesOrderID int NOT NULL AUTO_INCREMENT,
                             orderDate date NOT NULL,
                             status varchar(30) NOT NULL,
                             customerID int NOT NULL,
                             PRIMARY KEY (salesOrderID),
                             FOREIGN KEY (customerID) REFERENCES Customers(customerID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. SalesOrderProducts: M:N linking Products and Orders
CREATE TABLE SalesOrderProducts (
                                    salesOrderProductsID int NOT NULL AUTO_INCREMENT,
                                    salesOrderID int NOT NULL,
                                    productID int NOT NULL,
                                    quantity int NOT NULL,
                                    PRIMARY KEY (salesOrderProductsID),
                                    FOREIGN KEY (salesOrderID) REFERENCES SalesOrders(salesOrderID) ON DELETE CASCADE,
                                    FOREIGN KEY (productID) REFERENCES Products(productID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. ProductMaterials: M:N "Recipe" linking Products and Inventory
CREATE TABLE ProductMaterials (
                                  productMaterialID int NOT NULL AUTO_INCREMENT,
                                  productID int NOT NULL,
                                  inventoryID int NOT NULL,
                                  quantityRequired decimal(10,2) NOT NULL,
                                  PRIMARY KEY (productMaterialID),
                                  FOREIGN KEY (productID) REFERENCES Products(productID) ON DELETE CASCADE,
                                  FOREIGN KEY (inventoryID) REFERENCES Inventory(inventoryID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Sample Data Insertion [cite: 94-120]
INSERT INTO Customers (companyName, contactName, email, phoneNumber)
VALUES
    ('Aura Fragrances', 'Lina Perez', 'contact@aura.com', '555-2100'),
    ('Nova Scents', 'Daniel Kim', 'sales@novascents.com', '555-3100'),
    ('Zenith Perfumes', 'Omar Khan', 'orders@zenith.com', '555-4100');

INSERT INTO Inventory (materialName, materialType, quantityAvailable, unitOfMeasure)
VALUES
    ('Alcohol Base', 'Liquid', 5000.00, 'liters'),
    ('Musk Oil', 'Fragrance', 800.00, 'liters'),
    ('50ml Glass Bottle', 'Packaging', 20000.00, 'units'),
    ('Spray Cap', 'Packaging', 20000.00, 'units');

INSERT INTO Products (productName, productType, unitSizeML)
VALUES
    ('Midnight Musk 50ml', 'Perfume', 50),
    ('Midnight Musk 100ml', 'Perfume', 100),
    ('Fresh Breeze Spray', 'Deodorant', 150);

INSERT INTO SalesOrders (orderDate, status, customerID)
VALUES
    ('2026-01-10', 'Pending', 1),
    ('2026-01-15', 'In Production', 2),
    ('2026-01-20', 'Completed', 1);

INSERT INTO SalesOrderProducts (salesOrderID, productID, quantity)
VALUES
    (1, 1, 500),
    (1, 2, 300),
    (2, 3, 800);

INSERT INTO ProductMaterials (productID, inventoryID, quantityRequired)
VALUES
    (1, 1, 0.05),
    (1, 2, 0.01),
    (1, 3, 1.00),
    (2, 1, 0.10),
    (2, 2, 0.02);

SET FOREIGN_KEY_CHECKS=1;
COMMIT;