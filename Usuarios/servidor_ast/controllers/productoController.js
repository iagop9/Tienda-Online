const Producto = require("../models/Producto");
const Usuario = require("../models/Usuario");
const mongoose = require('mongoose');


exports.createUsuario = async (req, res) => 
{
    try
    {
        let usuario;

        usuario = new Usuario(req.body);

        await usuario.save();
        res.send(usuario)
    }
    catch (error)
    {
        console.log(error);
        res.status(500).send('Algo sucedió...')
    }
}

exports.getInitialList = async (req, res) => {
    return res.json([]);
};

exports.getUsuarios= async (req, res) => 
{
    try {
        const { userId } = req.params;
    
        // 1) Buscamos al usuario que pide la lista
        const currentUser = await Usuario.findById(userId);
        if (!currentUser) {
        return res.status(404).json({ msg: 'Usuario no encontrado' });
        }
    
        let usuarios;
        if (currentUser.rol === 'Administrador') {
        // 2a) Si es admin: devolvemos todos
        usuarios = await Usuario.find();
        } else {
        // 2b) Si no: sólo devolvemos su propio registro
        return res.status(403).json({ msg: 'Usuario sin permisos' });
        }
    
        return res.json(usuarios);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: 'Error al obtener usuarios' });
    }
};

exports.deleteUsuario = async (req,res) => 
{
    try
    {
        let usuario = await Usuario.findById(req.params.id);

        if(!usuario) res.status(404).json({msg : 'No existe el usuario con ese ID'});

        await Usuario.findByIdAndDelete(req.params.id);
        res.json({msg: 'Usuario eliminado correctamente'});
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

exports.searchProductsByRol = async (req, res) => {
    try {
        console.log("11111");
        const rol = req.query.rol.trim();
        if (!rol){
            return res.status(400).json({ msg : 'Se requiere un rol'});
        }

        console.log(rol); // Para asegurarte de que recibes el tipoUsuario correctamente.

        const usuarios = await Usuario.find({ rol: rol });

        console.log(usuarios);

        if(usuarios.length == 0) {
            return res.status(404).json({ msg : 'No existe ningún usuario con ese rol'});
        }
        res.json(usuarios);
        console.log("22222");
        console.log(usuarios);
    } catch (error) {
        console.error(error);
        res.status(500).send('Algo sucedió...');
    }
}

exports.answerUserType = async (req, res) =>
{
    try
    {
        const { id } = req.params;
        const user = await Usuario.findById({ id });

        if (!user) return res.json({ isAdmin: false });     
        return res.json({ isAdmin: user.role === 'Administrador' });
    }
    catch (err)
    {
        return res.status(500).json({ error: 'Error interno' });
    }
}

  