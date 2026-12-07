package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.SessionRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class AuthInterceptorTest extends AbstractApiTest {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    private String adminToken;
    private String agriculteurToken;

    @BeforeEach
    void setUp() {
        adminToken = createUserAndSession("auth-admin@test.com", "ADMINISTRATEUR");
        agriculteurToken = createUserAndSession("auth-agri@test.com", "AGRICULTEUR");
    }

    private String createUserAndSession(String email, String role) {
        Utilisateur u = utilisateurRepository.findByEmail(email).orElseGet(() -> {
            Utilisateur newU = new Utilisateur();
            newU.setEmail(email);
            newU.setNom("Test");
            newU.setPrenom("Auth");
            newU.setTelephone("12345678");
            newU.setRole(role);
            newU.setStatut("ACTIF");
            newU.setMotDePasseHash("placeholder_hash");
            newU.setDateCreation(Dates.nowIso());
            return utilisateurRepository.save(newU);
        });

        Session session = new Session();
        session.setId(UUID.randomUUID().toString());
        session.setUtilisateurId(u.getId());
        session.setExpiresAt(Dates.plusHoursIso(Dates.nowIso(), 8));
        sessionRepository.save(session);
        return session.getId();
    }

    @Test
    void noToken_returns401() throws Exception {
        mockMvc.perform(get("/test-auth/protected")
                        .accept(MediaType.APPLICATION_XML))
                .andExpect(status().isUnauthorized())
                .andExpect(xpath("/error/code").string("UNAUTHENTICATED"));
    }

    @Test
    void publicEndpoint_noToken_returns200() throws Exception {
        mockMvc.perform(get("/test-auth/public")
                        .accept(MediaType.APPLICATION_XML))
                .andExpect(status().isOk());
    }

    @Test
    void validToken_protectedEndpoint_returns200() throws Exception {
        mockMvc.perform(get("/test-auth/protected")
                        .header("Authorization", "Bearer " + adminToken)
                        .accept(MediaType.APPLICATION_XML))
                .andExpect(status().isOk());
    }

    @Test
    void wrongRole_returns403() throws Exception {
        mockMvc.perform(get("/test-auth/admin-only")
                        .header("Authorization", "Bearer " + agriculteurToken)
                        .accept(MediaType.APPLICATION_XML))
                .andExpect(status().isForbidden())
                .andExpect(xpath("/error/code").string("FORBIDDEN"));
    }

    @Test
    void adminRole_adminEndpoint_returns200() throws Exception {
        mockMvc.perform(get("/test-auth/admin-only")
                        .header("Authorization", "Bearer " + adminToken)
                        .accept(MediaType.APPLICATION_XML))
                .andExpect(status().isOk());
    }

    @Test
    void expiredToken_returns401() throws Exception {
        // Create session that is already expired using the admin user
        Utilisateur u = utilisateurRepository.findByEmail("auth-admin@test.com").orElseGet(() -> {
            Utilisateur newU = new Utilisateur();
            newU.setEmail("auth-admin@test.com");
            newU.setNom("Test");
            newU.setPrenom("Auth");
            newU.setTelephone("12345678");
            newU.setRole("ADMINISTRATEUR");
            newU.setStatut("ACTIF");
            newU.setMotDePasseHash("placeholder_hash");
            newU.setDateCreation(Dates.nowIso());
            return utilisateurRepository.save(newU);
        });

        Session expired = new Session();
        expired.setId(UUID.randomUUID().toString());
        expired.setUtilisateurId(u.getId());
        expired.setExpiresAt("2020-01-01T00:00:00");
        sessionRepository.save(expired);

        mockMvc.perform(get("/test-auth/protected")
                        .header("Authorization", "Bearer " + expired.getId())
                        .accept(MediaType.APPLICATION_XML))
                .andExpect(status().isUnauthorized());
    }
}
