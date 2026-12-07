package com.oliveconnect;

import com.oliveconnect.common.ApiError;
import com.oliveconnect.common.Public;
import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/test-auth")
public class TestAuthController {

    @GetMapping(value = "/public", produces = MediaType.APPLICATION_XML_VALUE)
    @Public
    public ResponseEntity<ApiError> publicEndpoint() {
        return ResponseEntity.ok(new ApiError("OK", "public", java.util.Collections.emptyList()));
    }

    @GetMapping(value = "/protected", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<ApiError> protectedEndpoint() {
        return ResponseEntity.ok(new ApiError("OK", "protected", java.util.Collections.emptyList()));
    }

    @GetMapping(value = "/admin-only", produces = MediaType.APPLICATION_XML_VALUE)
    @RequireRole(Role.ADMINISTRATEUR)
    public ResponseEntity<ApiError> adminOnly() {
        return ResponseEntity.ok(new ApiError("OK", "admin", java.util.Collections.emptyList()));
    }
}
