const express = require('express');
const app = express();
const path = require('path');

const db = require('./database/db-connector');

const PORT = 3531;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Home
app.get('/', function(req, res) {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// READ Customers
app.get('/Customers', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT customerID, companyName, contactName, email, phoneNumber
       FROM Customers
       ORDER BY customerID ASC;`
    );
    res.render('customers', { customers: rows });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

// EDIT Customers
app.get('/Customers/:id/edit', async (req, res) => {
  try {
    const customerID = req.params.id;

    const [rows] = await db.query(
      `SELECT customerID, companyName, contactName, email, phoneNumber
       FROM Customers
       WHERE customerID = ?;`,
      [customerID]
    );

    if (rows.length === 0) {
      return res.status(404).send('Customer not found');
    }

    res.render('customer_edit', { customer: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/Customers/create', function (req, res) {
    res.render('customers/add_customer'); // your .hbs file
});

// CREATE Customers
app.post('/Customers/create', async function (req, res) {
    try {
        let data = req.body;

        if (!data.create_customer_email)
            data.create_customer_email = null;

        if (!data.create_customer_phone)
            data.create_customer_phone = null;

        const query1 = `CALL sp_CreateCustomer(?, ?, ?, ?, @new_id);`;

        await db.query(query1, [
            data.create_customer_companyName,
            data.create_customer_contactName,
            data.create_customer_email,
            data.create_customer_phone,
        ]);

        // Get the OUT parameter properly
        const [[result]] = await db.query(`SELECT @new_id AS new_id;`);

        console.log(`CREATE Customers. ID: ${result.new_id}`);

        res.redirect('/Customers');

    } catch (error) {
    console.error('FULL ERROR:', error);
    res.status(500).send(error.message);
    }
});

// UPDATE Customers

app.post('/Customers/update', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `UPDATE Customers
       SET companyName = ?, contactName = ?, email = ?, phoneNumber = ?
       WHERE customerID = ?;`,
      [
        data.companyName,
        data.contactName,
        data.email || null,
        data.phoneNumber || null,
        data.customerID
      ]
    );

    res.redirect('/Customers');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

// DELETE Customers

app.post('/Customers/delete', async (req, res) => {
  try {
    await db.query(`DELETE FROM Customers WHERE customerID = ?;`, [
      req.body.customerID
    ]);
    res.redirect('/Customers');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

// Route to render the create customer form
app.get('/Customers/create', (req, res) => {
  res.render('customer_create');
});

app.get('/Products', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT productID, productName, productType, unitSizeML
       FROM Products
       ORDER BY productID ASC;`
    );
    res.render('products/browse', { products: rows });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/Products/create', (req, res) => {
  res.render('products/add');
});

app.post('/Products/create', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `INSERT INTO Products (productName, productType, unitSizeML)
       VALUES (?, ?, ?);`,
      [
        data.productName,
        data.productType,
        parseInt(data.unitSizeML, 10)
      ]
    );

    res.redirect('/Products');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/Products/:id/edit', async (req, res) => {
  try {
    const productID = req.params.id;

    const [rows] = await db.query(
      `SELECT productID, productName, productType, unitSizeML
       FROM Products
       WHERE productID = ?;`,
      [productID]
    );

    if (rows.length === 0) return res.status(404).send('Product not found');

    res.render('products/edit', { product: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/Products/update', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `UPDATE Products
       SET productName = ?, productType = ?, unitSizeML = ?
       WHERE productID = ?;`,
      [
        data.productName,
        data.productType,
        parseInt(data.unitSizeML, 10),
        parseInt(data.productID, 10)
      ]
    );

    res.redirect('/Products');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/Products/delete', async (req, res) => {
  try {
    await db.query(
      `DELETE FROM Products WHERE productID = ?;`,
      [req.body.productID]
    );
    res.redirect('/Products');
  } catch (error) {
    // If you have SalesOrderProducts/ProductMaterials, delete may be blocked by FK.
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/SalesOrders', async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT so.salesOrderID, so.orderDate, so.status, so.customerID,
              c.companyName
       FROM SalesOrders so
       JOIN Customers c ON so.customerID = c.customerID
       ORDER BY so.salesOrderID ASC;`
    );

    res.render('salesorders/browse', { orders });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/SalesOrders/create', async (req, res) => {
  try {
    const [customers] = await db.query(
      `SELECT customerID, companyName
       FROM Customers
       ORDER BY companyName ASC;`
    );

    // You can hardcode statuses for now
    const statuses = ['Pending', 'In Production', 'Completed', 'Shipped'];

    res.render('salesorders/add', { customers, statuses });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/SalesOrders/create', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `INSERT INTO SalesOrders (orderDate, status, customerID)
       VALUES (?, ?, ?);`,
      [
        data.orderDate,         // "YYYY-MM-DD"
        data.status,
        parseInt(data.customerID, 10),
      ]
    );

    res.redirect('/SalesOrders');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/SalesOrders/:id/edit', async (req, res) => {
  try {
    const salesOrderID = req.params.id;

    const [orderRows] = await db.query(
      `SELECT salesOrderID, orderDate, status, customerID
       FROM SalesOrders
       WHERE salesOrderID = ?;`,
      [salesOrderID]
    );
    if (orderRows.length === 0) return res.status(404).send('Sales order not found');

    const [customers] = await db.query(
      `SELECT customerID, companyName
       FROM Customers
       ORDER BY companyName ASC;`
    );

    const statuses = ['Pending', 'In Production', 'Completed', 'Shipped'];

    res.render('salesorders/edit', {
      order: orderRows[0],
      customers,
      statuses
    });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/SalesOrders/update', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `UPDATE SalesOrders
       SET orderDate = ?, status = ?, customerID = ?
       WHERE salesOrderID = ?;`,
      [
        data.orderDate,
        data.status,
        parseInt(data.customerID, 10),
        parseInt(data.salesOrderID, 10),
      ]
    );

    res.redirect('/SalesOrders');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/SalesOrders/delete', async (req, res) => {
  try {
    await db.query(
      `DELETE FROM SalesOrders WHERE salesOrderID = ?;`,
      [req.body.salesOrderID]
    );
    res.redirect('/SalesOrders');
  } catch (error) {
    // If you have SalesOrderProducts rows referencing this order,
    // this may fail unless ON DELETE CASCADE is set on that FK or you delete line-items first.
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/Inventory', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT inventoryID, materialName, materialType, quantityAvailable, unitOfMeasure
       FROM Inventory
       ORDER BY inventoryID ASC;`
    );
    res.render('inventory/browse', { inventory: rows });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/Inventory/create', (req, res) => {
  res.render('inventory/add');
});

app.post('/Inventory/create', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `INSERT INTO Inventory (materialName, materialType, quantityAvailable, unitOfMeasure)
       VALUES (?, ?, ?, ?);`,
      [
        data.materialName,
        data.materialType,
        parseFloat(data.quantityAvailable),
        data.unitOfMeasure
      ]
    );

    res.redirect('/Inventory');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/Inventory/:id/edit', async (req, res) => {
  try {
    const inventoryID = req.params.id;

    const [rows] = await db.query(
      `SELECT inventoryID, materialName, materialType, quantityAvailable, unitOfMeasure
       FROM Inventory
       WHERE inventoryID = ?;`,
      [inventoryID]
    );

    if (rows.length === 0) return res.status(404).send('Inventory item not found');

    res.render('inventory/edit', { item: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/Inventory/update', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `UPDATE Inventory
       SET materialName = ?, materialType = ?, quantityAvailable = ?, unitOfMeasure = ?
       WHERE inventoryID = ?;`,
      [
        data.materialName,
        data.materialType,
        parseFloat(data.quantityAvailable),
        data.unitOfMeasure,
        parseInt(data.inventoryID, 10)
      ]
    );

    res.redirect('/Inventory');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/Inventory/delete', async (req, res) => {
  try {
    await db.query(
      `DELETE FROM Inventory WHERE inventoryID = ?;`,
      [req.body.inventoryID]
    );
    res.redirect('/Inventory');
  } catch (error) {
    // May fail later if ProductMaterials references this inventoryID.
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/ProductMaterials', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT pm.productMaterialID, pm.productID, pm.inventoryID, pm.quantityRequired,
              p.productName,
              i.materialName, i.unitOfMeasure
       FROM ProductMaterials pm
       JOIN Products p ON pm.productID = p.productID
       JOIN Inventory i ON pm.inventoryID = i.inventoryID
       ORDER BY pm.productMaterialID ASC;`
    );

    res.render('product_materials/browse', { rows });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/ProductMaterials/create', async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT productID, productName
       FROM Products
       ORDER BY productName ASC;`
    );

    const [inventory] = await db.query(
      `SELECT inventoryID, materialName, unitOfMeasure
       FROM Inventory
       ORDER BY materialName ASC;`
    );

    res.render('product_materials/add', { products, inventory });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/ProductMaterials/create', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `INSERT INTO ProductMaterials (productID, inventoryID, quantityRequired)
       VALUES (?, ?, ?);`,
      [
        parseInt(data.productID, 10),
        parseInt(data.inventoryID, 10),
        parseFloat(data.quantityRequired)
      ]
    );

    res.redirect('/ProductMaterials');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/ProductMaterials/:id/edit', async (req, res) => {
  try {
    const productMaterialID = req.params.id;

    const [pmRows] = await db.query(
      `SELECT productMaterialID, productID, inventoryID, quantityRequired
       FROM ProductMaterials
       WHERE productMaterialID = ?;`,
      [productMaterialID]
    );
    if (pmRows.length === 0) return res.status(404).send('Recipe row not found');

    const [products] = await db.query(
      `SELECT productID, productName
       FROM Products
       ORDER BY productName ASC;`
    );

    const [inventory] = await db.query(
      `SELECT inventoryID, materialName, unitOfMeasure
       FROM Inventory
       ORDER BY materialName ASC;`
    );

    res.render('product_materials/edit', {
      pm: pmRows[0],
      products,
      inventory
    });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/ProductMaterials/update', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `UPDATE ProductMaterials
       SET productID = ?, inventoryID = ?, quantityRequired = ?
       WHERE productMaterialID = ?;`,
      [
        parseInt(data.productID, 10),
        parseInt(data.inventoryID, 10),
        parseFloat(data.quantityRequired),
        parseInt(data.productMaterialID, 10)
      ]
    );

    res.redirect('/ProductMaterials');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/ProductMaterials/delete', async (req, res) => {
  try {
    await db.query(
      `DELETE FROM ProductMaterials WHERE productMaterialID = ?;`,
      [parseInt(req.body.productMaterialID, 10)]
    );
    res.redirect('/ProductMaterials');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/SalesOrderProducts', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT sop.salesOrderProductsID, sop.salesOrderID, sop.productID, sop.quantity,
              so.orderDate, so.status,
              c.companyName,
              p.productName, p.unitSizeML
       FROM SalesOrderProducts sop
       JOIN SalesOrders so ON sop.salesOrderID = so.salesOrderID
       JOIN Customers c ON so.customerID = c.customerID
       JOIN Products p ON sop.productID = p.productID
       ORDER BY sop.salesOrderProductsID ASC;`
    );

    res.render('sales_order_products/browse', { rows });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/SalesOrderProducts/create', async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT so.salesOrderID,
              CONCAT('Order #', so.salesOrderID, ' - ', c.companyName, ' - ', so.status) AS label
       FROM SalesOrders so
       JOIN Customers c ON so.customerID = c.customerID
       ORDER BY so.salesOrderID DESC;`
    );

    const [products] = await db.query(
      `SELECT productID,
              CONCAT(productName, ' (', unitSizeML, 'mL)') AS label
       FROM Products
       ORDER BY productName ASC;`
    );

    res.render('sales_order_products/add', { orders, products });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/SalesOrderProducts/create', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `INSERT INTO SalesOrderProducts (salesOrderID, productID, quantity)
       VALUES (?, ?, ?);`,
      [
        parseInt(data.salesOrderID, 10),
        parseInt(data.productID, 10),
        parseInt(data.quantity, 10)
      ]
    );

    res.redirect('/SalesOrderProducts');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/SalesOrderProducts/:id/edit', async (req, res) => {
  try {
    const salesOrderProductsID = req.params.id;

    const [sopRows] = await db.query(
      `SELECT salesOrderProductsID, salesOrderID, productID, quantity
       FROM SalesOrderProducts
       WHERE salesOrderProductsID = ?;`,
      [salesOrderProductsID]
    );
    if (sopRows.length === 0) return res.status(404).send('Line item not found');

    const [orders] = await db.query(
      `SELECT so.salesOrderID,
              CONCAT('Order #', so.salesOrderID, ' - ', c.companyName, ' - ', so.status) AS label
       FROM SalesOrders so
       JOIN Customers c ON so.customerID = c.customerID
       ORDER BY so.salesOrderID DESC;`
    );

    const [products] = await db.query(
      `SELECT productID,
              CONCAT(productName, ' (', unitSizeML, 'mL)') AS label
       FROM Products
       ORDER BY productName ASC;`
    );

    res.render('sales_order_products/edit', {
      sop: sopRows[0],
      orders,
      products
    });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/SalesOrderProducts/update', async (req, res) => {
  try {
    const data = req.body;

    await db.query(
      `UPDATE SalesOrderProducts
       SET salesOrderID = ?, productID = ?, quantity = ?
       WHERE salesOrderProductsID = ?;`,
      [
        parseInt(data.salesOrderID, 10),
        parseInt(data.productID, 10),
        parseInt(data.quantity, 10),
        parseInt(data.salesOrderProductsID, 10)
      ]
    );

    res.redirect('/SalesOrderProducts');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.post('/SalesOrderProducts/delete', async (req, res) => {
  try {
    await db.query(
      `DELETE FROM SalesOrderProducts WHERE salesOrderProductsID = ?;`,
      [parseInt(req.body.salesOrderProductsID, 10)]
    );
    res.redirect('/SalesOrderProducts');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.listen(PORT, function(){
  console.log('Express started on http://classwork.engr.oregonstate.edu:' + PORT);
});

app.post('/Customers/delete', async (req, res) => {
  try {
    await db.query(`DELETE FROM Customers WHERE customerID = ?`, [
      req.body.delete_customerID
    ]);
    res.redirect('/Customers');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

const { engine } = require('express-handlebars');
app.engine('.hbs', engine({
  extname: '.hbs',
  defaultLayout: 'main',
  helpers: {
    ifEquals: function(a, b, options) {
      return (String(a) === String(b)) ? options.fn(this) : options.inverse(this);
    }
  }
}));
app.set('view engine', '.hbs');
app.set('views', path.join(__dirname, 'views'));