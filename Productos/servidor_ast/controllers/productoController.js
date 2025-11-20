const Producto = require("../models/Producto");
const mongoose = require('mongoose');
const http = require('http');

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

    if(data.rol !== 'Administrador')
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

/*
    let rol;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
        if (!data.rol) {
          return res.status(500).json({ msg: 'Respuesta inesperada de usuarios' });
        }
        rol = data.rol;
      } else if (Array.isArray(data)) {
        const usuario = data.find(u => u._id === userId);
        if (!usuario) {
          return res.status(404).json({ msg: 'Usuario no encontrado' });
        }
        rol = usuario.rol;
      } else {
        return res.status(500).json({ msg: 'Formato de respuesta inválido' });
      }
  
      // 2) Devolvemos productos solo si es Administrador
      if (rol !== 'Administrador') {
        return res.json([]);
      }
      const products = await Producto.find();
      return res.json(products);
  
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: 'Error al validar usuario' });
    }*/
}

exports.updateProduct = async (req,res) => 
{
    try
    {
        const {marca, tipoGafa, color, cantidad, precio, estado} = req.body;
        let producto = await Producto.findById(req.params.id);

        if(!producto) res.status(404).json({msg : 'No existe el producto con ese ID'});

        producto.marca = marca;
        producto.tipoGafa = tipoGafa;
        producto.color = color;
        producto.cantidad = cantidad;
        producto.precio = precio;
        producto.estado = estado;

        producto = await Producto.findOneAndUpdate({_id : req.params.id}, producto, {new: true})
        res.json(producto);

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

exports.askUserType = async (req, res) =>
{
    const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: 'Falta userId' });
  }

  // Llamada al users service
  const options = {
    hostname: 'localhost',
    port: 6002,
    path: `/users/adminById/${encodeURIComponent(userId)}`,
    method: 'GET'
  };

  const checkReq = http.request(options, checkRes => {
    let body = '';
    checkRes.on('data', chunk => body += chunk);
    checkRes.on('end', async () => {
      try {
        const { isAdmin } = JSON.parse(body);
        if (!isAdmin) {
          return res.status(403).json({ error: 'No autorizado' });
        }
        // Si es admin, sí devolvemos productos
        const products = await Producto.find();
        return res.json(products);
      } catch (e) {
        return res.status(500).json({ error: 'Error parseando respuesta' });
      }
    });
  });

  checkReq.on('error', () => res.status(500).json({ error: 'Error verificando usuario' }));
  checkReq.end();
}

  