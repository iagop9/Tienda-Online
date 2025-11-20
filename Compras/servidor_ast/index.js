const express = require('express');
const connectDB = require('./config/db');
const cors = require("cors");

//Creacion del servidor
const app = express();

//Conectamos a la DB

const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/miBaseDeDatos')
  .then(() => console.log('BD Conectada'))
  .catch(err => console.error('Error al conectar a MongoDB:', err));

 

app.use(express.json());
app.use(cors());

app.use('/api/compras', require('./routes/producto'));

 
app.listen(5001, () => 
{
    console.log('El servidor esta en el puerto 5k1');
})   