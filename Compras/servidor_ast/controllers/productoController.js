const Producto = require("../models/Producto");
const pedido = require("../models/Pedido");
const Pedido = require("../models/Pedido");
const mongoose = require('mongoose');

const USERS_API = 'http://localhost:6002/api/users';

exports.createProduct = async (req, res) => 
{
    try
    {
        let producto;

        producto = new Producto(req.body);

        await producto.save();
        res.send(producto)
    }
    catch (error)
    {
        console.log(error);
        res.status(500).send('Algo sucedió...')
    }
}

exports.getProducts = async (req, res) => 
{
    const userId = req.query.userId;
  if (!userId) {
    return res.status(400).json({ msg: 'Falta userId en query string' });
  }

  try {
    // 1) Consultar rol en microservicio usuarios
    const url = `${USERS_API}/usuarios/rol/${encodeURIComponent(userId)}` ;

    const resp = await fetch(url);
    if (!resp.ok) return res.status(500).json({ msg: 'Error al consultar rol de usuario' });

    const data = await resp.json();

    if(data.rol !== 'Cliente')
    {
        return res.status(403).json({ msg: 'No autorizado' });
    }

    const products = await Producto.find();
    return res.json(products);

  }
  catch (err)
  {
    console.error(err);
    return res.status(500).json({ msg: 'Error al validar usuario' });
  }
}

exports.getPedidos = async (req, res) => 
{
    const userId = req.query.userId;
    if (!userId) {
        return res.status(400).json({ msg: 'Falta userId en query string' });
    }
    
    try {
        // 1) Consultar rol en microservicio usuarios
        const url = `${USERS_API}/usuarios/rol/${encodeURIComponent(userId)}` ;
    
        const resp = await fetch(url);
        if (!resp.ok) return res.status(500).json({ msg: 'Error al consultar rol de usuario' });
    
        const data = await resp.json();
    
        if(data.rol !== 'Cliente')
        {
            return res.status(403).json({ msg: 'No autorizado' });
        }
    
        const pedidos = await Pedido.find();
        return res.json(pedidos);
    
    }
    catch (err)
    {
        console.error(err);
        return res.status(500).json({ msg: 'Error al validar usuario' });
    }
}


exports.updateProduct = async (req,res) => 
{
    try
    {
        const {marca, tipoGafa, color, cantidad, precio} = req.body;
        let producto = await Producto.findById(req.params.id);

        if(!producto) res.status(404).json({msg : 'No existe el producto con ese ID'});

        producto.marca = marca;
        producto.tipoGafa = tipoGafa;
        producto.color = color;
        producto.cantidad = cantidad;
        producto.precio = precio;

        producto = await Producto.findOneAndUpdate({_id : req.params.id}, producto, {new: true})
        res.json(producto);

    }
    catch (error)
    {
        console.log(error);
        res.status(500).send('Algo sucedió...')
    }
}

exports.updatePedido = async (req,res) => 
    {
        try
        {
            const {nombreComprador, direccion} = req.body;
            let pedido = await Pedido.findById(req.params.id);
    
            if (!pedido) return res.status(404).json({msg : 'No existe el pedido con ese ID'});
    
            pedido.nombreComprador = nombreComprador;
            pedido.direccion = direccion;
    
            pedido = await Pedido.findOneAndUpdate({_id : req.params.id}, pedido, {new: true})
            res.json(pedido);
    
        }
        catch (error)
        {
            console.log(error);
            res.status(500).send('Algo sucedió...')
        }
    }

exports.getSingleProduct = async (req, res) => {
    try {
        const searchTerm = req.params.id; // Puede ser un ID o un nombre
        let productos;

        if (mongoose.Types.ObjectId.isValid(searchTerm)) {
            // Buscar por ID (retorna un solo producto)
            const producto = await Producto.findById(searchTerm);
            productos = producto ? [producto] : []; // Convertir a array para mantener consistencia en la respuesta
        } else {
            // Buscar por marca (puede devolver varios productos)
            productos = await Producto.find({ marca: new RegExp(`^${searchTerm}$`, 'i') });
        }

        if (productos.length === 0) {
            return res.status(404).json({ msg: 'No existe ningún producto con ese ID o marca' });
        }

        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).send('Algo sucedió...');
    }
};


exports.deleteProduct = async (req,res) => 
{
    try
    {
        let producto = await Producto.findById(req.params.id);

        if(!producto) res.status(404).json({msg : 'No existe el producto con ese ID'});

        await Producto.findByIdAndDelete(req.params.id);
        res.json({msg: 'Producto eliminado correctamente'});
    }
    catch (error)
    {
        console.log(error);
        res.status(500).send('Algo sucedió...')
    }    
}

exports.deletePedido = async (req, res) => {
    try {
        // Obtener el pedido por su ID
        const pedido = await Pedido.findById(req.params.id);
        if (!pedido) {
            return res.status(404).json({ msg: 'No existe el pedido con ese ID' });
        }

        // Obtener el producto relacionado con el pedido
        const producto = await Producto.findById(pedido.idProducto);

        if (!producto) {
            // Si no se encuentra el producto, eliminar solo el pedido
            await Pedido.findByIdAndDelete(req.params.id);
            return res.json({ msg: 'Pedido eliminado correctamente, pero el producto ya no existe.' });
        }

        // Restaurar la cantidad del producto
        producto.cantidad += pedido.cantidadCompra;
        await producto.save();

        // Eliminar el pedido
        await Pedido.findByIdAndDelete(req.params.id);
        return res.json({ msg: 'Pedido eliminado correctamente, y cantidad restaurada en el producto.' });

    } catch (error) {
        console.log('Error en la eliminación:', error);
        return res.status(500).send('Algo sucedió...');
    }
};


exports.buyProduct = async (req, res) => {
    try {
        const { idCliente, idProducto, cantidadCompra, nombreComprador, direccion } = req.body;

        // Buscar el producto por su ID
        let producto = await Producto.findById(idProducto);

        if (!producto) {
            return res.status(404).json({ msg: 'No existe el producto con ese ID' });
        }

        // Verificar que haya suficiente stock
        if (producto.cantidad < cantidadCompra) {
            return res.status(400).json({ msg: 'No hay suficiente stock para la compra' });
        }

        // Actualizar el stock del producto
        producto.cantidad -= cantidadCompra; 
        await producto.save(); 

        // Crear un nuevo pedido
        const pedido = new Pedido({
            idCliente: idCliente,
            idProducto: producto._id,
            cantidadCompra: cantidadCompra,
            nombreComprador: nombreComprador,
            direccion: direccion
        });

        await pedido.save();  

        res.json({ msg: 'Producto comprado y pedido creado correctamente', pedido: pedido });
        
    } catch (error) {
        console.log(error);
        res.status(500).send('Algo sucedió...');
    }
};



exports.searchProductsByMarca = async (req, res) => {
    try {
        const marca = req.query.marca;
        if (!marca) {
            return res.status(400).json({ msg: 'Se requiere una marca' });
        }

        const productos = await Producto.find({ marca: new RegExp(marca, 'i') });

        if (productos.length === 0) {
            return res.status(404).json({ msg: 'No existe ningún producto con esa marca' });
        }

        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).send('Algo sucedió...');
    }
};

exports.searchProductsByTipoGafa = async (req, res) => {
    try {
        const tipoGafa = req.query.tipoGafa;
        if (!tipoGafa){
            return res.status(400).json({ msg : 'Se requiere un tipo de gafa'});
        }

        const productos = await Producto.find({ tipoGafa : new RegExp(tipoGafa, 'i')});

        if(productos.length == 0) {
            return res.status(404).json({ msg : 'No existe ningún producto con ese tipo de gafa'});
        }
        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).send('Algo sucedió...');
    }
}

    exports.searchProductsByNombre = async (req, res) => {
        try {
            const nombreComprador = req.query.nombreComprador;
            if (!nombreComprador) {
                return res.status(400).json({ msg: 'Se requiere un nombre' });
            }

            const pedidos = await Pedido.aggregate([
                // FILTRO por idCliente
                {
                    $match: {
                    nombreComprador: new RegExp(nombreComprador, 'i') 
                    }
                },
                // JOIN con la colección de productos
                {
                    $lookup: {
                    from: 'Producto',           // nombre de la colección en Mongo
                    localField: 'idProducto',   // campo en Pedido
                    foreignField: '_id',        // campo en Producto
                    as: 'productoInfo'
                    }
                },
                {
                    $unwind: {
                      path: '$productoInfo',
                      preserveNullAndEmptyArrays: false
                    }
                  },  // desenrollar array
                // SÓLO expongo los campos que me interesan
                {
                    $project: {
                    _id: 1,
                    idCliente: 1,
                    nombreComprador: 1,
                    cantidadCompra: 1,
                    direccion: 1,
                    fecha: 1,
                    marca:       '$productoInfo.marca',
                    tipoGafa:    '$productoInfo.tipoGafa',
                    precio:      '$productoInfo.precio'
                    }
                }
                ]);
            
                return res.json(pedidos);
        } catch (error) {
            console.error(error);
            res.status(500).send('Algo sucedió...');
        }
    };



  