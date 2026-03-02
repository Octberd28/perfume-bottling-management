const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'classmysql.engr.oregonstate.edu', 
    user: 'cs340_bernardo',
    password: '2764',
    database: 'cs340_bernardo',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;