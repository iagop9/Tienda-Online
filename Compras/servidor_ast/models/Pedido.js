//  ID del artículo, ID del cliente, cantidad, nombre del comprador, y dirección de envío

const mongoose = require('mongoose');

const ProductoSchema = mongoose.Schema(
{
    idCliente: 
    {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    idProducto: 
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producto',  // Relacionado con el modelo Producto
        required: true
    },
    cantidadCompra: 
    {
        type: Number,
        required: true
    },
    nombreComprador: 
    {
        type: String,
        required: true
    },
    direccion: 
    {
        type: String,
        required: true
    },
    fechaCreacion:
    {
        type: Date, 
        default: Date.now()
    }
});

module.exports = mongoose.model('Pedido', ProductoSchema, 'Pedido');