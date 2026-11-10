package com.sistemas_inventario_backend.controladores;

import com.sistemas_inventario_backend.entidades.Plataforma;
import com.sistemas_inventario_backend.servicios.PlataformaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/plataformas")
@RequiredArgsConstructor
public class PlataformaController {

    private final PlataformaService service;

    @GetMapping("/activos")
    public List<Plataforma> listarActivos() {
        return service.listarActivos();
    }

    @GetMapping("/por-tipo/{recursoTipoCodigo}")
    public List<Plataforma> listarPorRecursoTipo(@PathVariable Long recursoTipoCodigo) {
        return service.listarPorRecursoTipo(recursoTipoCodigo);
    }

    @PostMapping("/registrar")
    public ResponseEntity<?> registrar(@RequestBody Map<String, Object> datos) {
        try {
            String descripcion = datos.get("descripcion").toString();
            Long recursoTipoCodigo = Long.valueOf(datos.get("recursoTipoCodigo").toString());
            Plataforma nueva = service.registrar(descripcion, recursoTipoCodigo);
            return ResponseEntity.ok(nueva);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }


}
