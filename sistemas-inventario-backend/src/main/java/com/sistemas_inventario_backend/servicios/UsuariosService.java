package com.sistemas_inventario_backend.servicios;


import com.sistemas_inventario_backend.autenticacion.InicioSesionRespuesta;
import com.sistemas_inventario_backend.autenticacion.RegistroRespuesta;
import com.sistemas_inventario_backend.autenticacion.RegistroSolicitud;
import com.sistemas_inventario_backend.entidades.Rol;
import com.sistemas_inventario_backend.entidades.Usuarios;
import com.sistemas_inventario_backend.repositorios.RolRepository;
import com.sistemas_inventario_backend.repositorios.UsuariosRepository;
import com.sistemas_inventario_backend.seguridad.SeguridadClave;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuariosService {

    private final UsuariosRepository usuariosRepository;
    private final RolRepository rolRepository;

    public UsuariosService(UsuariosRepository usuariosRepository, RolRepository rolRepository) {
        this.usuariosRepository = usuariosRepository;
        this.rolRepository = rolRepository;
    }

    // Crear o guardar un usuario nuevo
    public Usuarios crear(Usuarios usuario) {
        try {
            usuario.setClave(SeguridadClave.encrypt(usuario.getClave()));
        } catch (Exception e) {
            throw new RuntimeException("Error encriptando contraseña", e);
        }
        if (usuario.getActivo() == null) {
            usuario.setActivo(true);
        }
        return usuariosRepository.save(usuario);
    }

    public Usuarios buscarPorUsuario(String usuario) {
        return usuariosRepository.findByUsuario(usuario);
    }

    public List<Usuarios> listar() {
        return usuariosRepository.findAll();
    }

    public Usuarios buscarPorId(Long id) {
        return usuariosRepository.findById(id).orElse(null);
    }

    // ============================================
    // LOGIN
    // ============================================
    public InicioSesionRespuesta login(String usuario, String clave) {
        Usuarios user = usuariosRepository.findByUsuario(usuario);

        if (user == null) {
            return new InicioSesionRespuesta("Usuario No Encontrado", null, null, null);
        }

        // Verificacion con AES: desencriptar la clave de la BD y comparar
        String claveDesencriptada;
        try {
            claveDesencriptada = SeguridadClave.decrypt(user.getClave());
        } catch (Exception e) {
            return new InicioSesionRespuesta("Error al validar contraseña", null, null, null);
        }

        if (!clave.equals(claveDesencriptada)) {
            return new InicioSesionRespuesta("Contraseña Incorrecta", null, null, null);
        }

        if (!user.getActivo()) {
            return new InicioSesionRespuesta("Usuario Inactivo", null, null, null);
        }

        return new InicioSesionRespuesta(
                "Inicio de Sesion Exitoso!!!",
                user.getUsuario(),
                user.getNombre(),
                user.getRol().getNombre()
        );
    }

    // ============================================
    // PERFIL
    // ============================================
    public Usuarios actualizarPerfil(String usuario, Usuarios datos) {
        Usuarios user = usuariosRepository.findByUsuario(usuario);
        if (user == null) return null;
        user.setNombre(datos.getNombre());
        return usuariosRepository.save(user);
    }

    public String cambiarClave(String usuario, String actual, String nueva) {
        Usuarios user = usuariosRepository.findByUsuario(usuario);
        if (user == null) return "Usuario no encontrado";

        try {
            String claveActualDesencriptada = SeguridadClave.decrypt(user.getClave());
            if (!actual.equals(claveActualDesencriptada)) {
                return "Contraseña actual incorrecta";
            }
            user.setClave(SeguridadClave.encrypt(nueva));
            usuariosRepository.save(user);
            return "Contraseña actualizada correctamente";
        } catch (Exception e) {
            return "Error al actualizar contraseña";
        }
    }

    public String obtenerClaveDesencriptada(String usuario) {
        Usuarios user = usuariosRepository.findByUsuario(usuario);
        if (user == null) return null;
        try {
            return SeguridadClave.decrypt(user.getClave());
        } catch (Exception e) {
            System.err.println("Error desencriptando clave: " + e.getMessage());
            return null;
        }
    }

    // ============================================
    // ADMIN
    // ============================================
    public Usuarios actualizarUsuarioAdmin(String usuario, Usuarios datos) {
        Usuarios user = usuariosRepository.findByUsuario(usuario);
        if (user == null) return null;

        user.setNombre(datos.getNombre());
        user.setUsuario(datos.getUsuario());
        user.setActivo(datos.getActivo());

        if (datos.getRol() != null) {
            user.setRol(datos.getRol());
        }

        return usuariosRepository.save(user);
    }

    public String cambiarClaveAdmin(String usuario, String nueva) {
        Usuarios user = usuariosRepository.findByUsuario(usuario);
        if (user == null) return "Usuario no encontrado";

        try {
            user.setClave(SeguridadClave.encrypt(nueva));
            usuariosRepository.save(user);
            return "Contraseña actualizada por admin";
        } catch (Exception e) {
            return "Error al actualizar contraseña";
        }
    }

    public RegistroRespuesta registrarAdmin(RegistroSolicitud datos) {
        Usuarios existente = usuariosRepository.findByUsuario(datos.getUsuario());
        if (existente != null) {
            return new RegistroRespuesta("El Usuario Ya Existe", null, null, null);
        }
        Rol rol = rolRepository.findById(datos.getRolId()).orElse(null);
        if (rol == null) {
            return new RegistroRespuesta("Rol no valido", null, null, null);
        }

        Usuarios nuevo = new Usuarios();
        nuevo.setUsuario(datos.getUsuario());
        nuevo.setNombre(datos.getNombre());
        try {
            nuevo.setClave(SeguridadClave.encrypt(datos.getClave()));
        } catch (Exception e) {
            return new RegistroRespuesta("Error encriptando contraseña", null, null, null);
        }
        nuevo.setActivo(true);
        nuevo.setRol(rol);

        usuariosRepository.save(nuevo);

        return new RegistroRespuesta(
                "Usuario creado por admin correctamente",
                nuevo.getUsuario(),
                nuevo.getNombre(),
                nuevo.getRol().getNombre()
        );
    }

    public void eliminarUsuario(String usuario) {
        Usuarios user = usuariosRepository.findByUsuario(usuario);
        if (user != null) {
            user.setActivo(false);
            usuariosRepository.save(user);
        }
    }

    // ============================================
    // POR ROL
    // ============================================
    public long contarUsuarioPorRol(Long rolId) {
        return usuariosRepository.countByRolId(rolId);
    }

    public List<Usuarios> buscarUsuarioPorRol(Long rolId) {
        return usuariosRepository.findByRolId(rolId);
    }
}
