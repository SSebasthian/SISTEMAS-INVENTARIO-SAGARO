package com.sistemas_inventario_backend.seguridad;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SeguridadConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                // Deshabilitamos CSRF para Postman
                .csrf(csrf -> csrf.disable())

                //Permite que el backend acepte peticiones desde otro origen (Angular corriendo en localhost:4200).
                //Si no activas CORS, Angular no podra conectar con tu backend.
                .cors(cors ->{})

                // Permite que cualquier peticion hacia cualquier endpoint sea accesible
                // sin autenticacion. Es decir, todo el backend queda publico.
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());

        // Construye y devuelve la configuracion de seguridad.
        return http.build();
    }


    //CODIFICACIoN DE CLAVES
    // Este metodo crea un PasswordEncoder usando BCrypt.
    // lo que evita almacenar contraseñas en texto plano.
    @Bean
    public PasswordEncoder codificarClave() {
        return new BCryptPasswordEncoder();
    }
}
