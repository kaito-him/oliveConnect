package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.model.Session;
import com.oliveconnect.repository.SessionRepository;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

/**
 * Base class for all integration tests.
 * All subclasses share ONE Spring context (same basex.path → same DynamicPropertySource hash).
 */
@SpringBootTest(properties = {"oliveconnect.seed=false", "oliveconnect.import.dir=target/test-import-inbox"})
@AutoConfigureMockMvc
public abstract class AbstractApiTest {

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected SessionRepository sessionRepository;

    // Single shared temp dir for the whole test run (static = class-level)
    private static Path sharedBasexDir;

    static {
        try {
            sharedBasexDir = Files.createTempDirectory("basex-integration-test-");
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    @DynamicPropertySource
    static void configureBasex(DynamicPropertyRegistry registry) {
        registry.add("oliveconnect.basex.path", sharedBasexDir::toString);
    }

    protected String token(String email) {
        Session session = new Session();
        session.setId(UUID.randomUUID().toString());
        session.setUtilisateurId(email);
        session.setExpiresAt(Dates.plusHoursIso(Dates.nowIso(), 8));
        sessionRepository.save(session);
        return session.getId();
    }

    protected ResultActions xmlGet(String url) throws Exception {
        return mockMvc.perform(get(url)
                .accept(MediaType.APPLICATION_XML));
    }

    protected ResultActions xmlGet(String url, String bearerToken) throws Exception {
        return mockMvc.perform(get(url)
                .header("Authorization", "Bearer " + bearerToken)
                .accept(MediaType.APPLICATION_XML));
    }

    protected ResultActions xmlPost(String url, String xmlBody, String bearerToken) throws Exception {
        MockHttpServletRequestBuilder req = post(url)
                .contentType(MediaType.APPLICATION_XML)
                .accept(MediaType.APPLICATION_XML)
                .content(xmlBody);
        if (bearerToken != null) {
            req = req.header("Authorization", "Bearer " + bearerToken);
        }
        return mockMvc.perform(req);
    }

    protected ResultActions xmlDelete(String url, String bearerToken) throws Exception {
        MockHttpServletRequestBuilder req = delete(url)
                .accept(MediaType.APPLICATION_XML);
        if (bearerToken != null) {
            req = req.header("Authorization", "Bearer " + bearerToken);
        }
        return mockMvc.perform(req);
    }

    protected ResultActions xmlPut(String url, String xmlBody, String bearerToken) throws Exception {
        MockHttpServletRequestBuilder req = put(url)
                .contentType(MediaType.APPLICATION_XML)
                .accept(MediaType.APPLICATION_XML)
                .content(xmlBody);
        if (bearerToken != null) {
            req = req.header("Authorization", "Bearer " + bearerToken);
        }
        return mockMvc.perform(req);
    }
}
