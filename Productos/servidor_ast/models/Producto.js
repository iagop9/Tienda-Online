const mongoose = require('mongoose');

const ProductoSchema = mongoose.Schema(
{
    marca: 
    {
        type: String,
        required: true
    },
    tipoGafa: 
    {
        type: String,
        required: true
    },
    color: 
    {
        type: String,
        required: true
    },
    cantidad: 
    {
        type: Number,
        required: true
    },
    precio: 
    {
        type: Number,
        required: true
    },
    estado:
    {
        type: String,
        required: true
    }
});

module.exports = mongoose.model('Producto', ProductoSchema, 'Producto');