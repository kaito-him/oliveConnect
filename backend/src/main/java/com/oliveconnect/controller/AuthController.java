package com.oliveconnect.controller;

import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Public;
import com.oliveconnect.model.LoginRequest;
import com.oliveconnect.model.ProfileRequest;
import com.oliveconnect.service.AuthService;
import com.oliveconnect.view.SessionView;
import com.oliveconnect.view.UtilisateurView;
import com.oliveconnect.xml.XmlMapper;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final XmlMapper xmlMapper;

    public AuthController(AuthService authService, XmlMapper xmlMapper) {
        this.authService = authService;
        this.xmlMapper = xmlMapper;
    }

    @Public
    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_XML_VALUE,
            produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<SessionView> login(@RequestBody String xml) {
        LoginRequest request = xmlMapper.parseAndValidate(xml, LoginRequest.class, "login.xsd");
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping(value = "/logout", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<Void> logout(@RequestHeader("Authorization") String authorization) {
        authService.logout(authorization.substring(7).trim());
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/me", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<UtilisateurView> me() {
        return ResponseEntity.ok(authService.me(AuthContext.current().getId()));
    }

    @PutMapping(value = "/profil", consumes = MediaType.APPLICATION_XML_VALUE,
            produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<UtilisateurView> updateProfile(@RequestBody String xml) {
        ProfileRequest req = xmlMapper.parseAndValidate(xml, ProfileRequest.class, "profil.xsd");
        return ResponseEntity.ok(authService.updateProfile(AuthContext.current().getId(), req));
    }
}
