import mysql from "mysql2/promise";

export const db = await mysql.createConnection({
    host: "localhost",
    user: "root",       
    password: "",        
    database: "tibufood"
});

console.log("Conectado a MySQL ✔");
