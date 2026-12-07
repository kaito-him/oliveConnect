package com.oliveconnect.common;

import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.SessionRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.xml.XmlMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final SessionRepository sessionRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final XmlMapper xmlMapper;

    public AuthInterceptor(SessionRepository sessionRepository,
                           UtilisateurRepository utilisateurRepository,
                           XmlMapper xmlMapper) {
        this.sessionRepository = sessionRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.xmlMapper = xmlMapper;
    }

    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws IOException {

        // Skip OPTIONS (CORS preflight)
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        // Only handle annotated controller methods
        if (!(handler instanceof HandlerMethod method)) {
            return true;
        }

        boolean isPublic = method.hasMethodAnnotation(Public.class)
                || method.getBeanType().isAnnotationPresent(Public.class);

        String authHeader = request.getHeader("Authorization");
        String token = null;
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7).trim();
        }

        // If public, still resolve user if a valid token is present
        if (isPublic) {
            if (token != null) {
                resolveUser(token);
            }
            return true;
        }

        // Protected: require valid token
        if (token == null) {
            sendError(response, HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                    "Authentification requise");
            return false;
        }

        Optional<Session> sessionOpt = sessionRepository.findById(Session.class, token);
        if (sessionOpt.isEmpty()) {
            sendError(response, HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                    "Session invalide ou expirée");
            return false;
        }

        Session session = sessionOpt.get();
        // Check expiry
        try {
            LocalDateTime expiresAt = LocalDateTime.parse(session.getExpiresAt(),
                    DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            if (LocalDateTime.now().isAfter(expiresAt)) {
                sendError(response, HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                        "Session expirée");
                return false;
            }
        } catch (Exception e) {
            sendError(response, HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                    "Session invalide");
            return false;
        }

        Optional<Utilisateur> userOpt = utilisateurRepository.findById(
                Utilisateur.class, session.getUtilisateurId());
        if (userOpt.isEmpty()) {
            sendError(response, HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                    "Utilisateur introuvable");
            return false;
        }

        Utilisateur user = userOpt.get();
        if (!"ACTIF".equals(user.getStatut())) {
            sendError(response, HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                    "Compte désactivé ou en attente d'activation");
            return false;
        }

        // Set auth context
        Role role = Role.valueOf(user.getRole());
        AuthContext.set(new AuthContext.CurrentUser(
                user.getId(), user.getEmail(), role,
                user.getPrenom() + " " + user.getNom()));

        // Check @RequireRole
        RequireRole requireRole = method.getMethodAnnotation(RequireRole.class);
        if (requireRole == null) {
            requireRole = method.getBeanType().getAnnotation(RequireRole.class);
        }
        if (requireRole != null) {
            boolean allowed = false;
            for (Role r : requireRole.value()) {
                if (r == role) {
                    allowed = true;
                    break;
                }
            }
            if (!allowed) {
                sendError(response, HttpStatus.FORBIDDEN, "FORBIDDEN",
                        "Acces refuse");
                return false;
            }
        }

        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request,
                                HttpServletResponse response,
                                Object handler,
                                Exception ex) {
        AuthContext.clear();
    }

    private void resolveUser(String token) {
        try {
            Optional<Session> sessionOpt = sessionRepository.findById(Session.class, token);
            if (sessionOpt.isEmpty()) return;
            Session session = sessionOpt.get();
            LocalDateTime expiresAt = LocalDateTime.parse(session.getExpiresAt(),
                    DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            if (LocalDateTime.now().isAfter(expiresAt)) return;
            Optional<Utilisateur> userOpt = utilisateurRepository.findById(
                    Utilisateur.class, session.getUtilisateurId());
            userOpt.ifPresent(user -> {
                if ("ACTIF".equals(user.getStatut())) {
                    Role role = Role.valueOf(user.getRole());
                    AuthContext.set(new AuthContext.CurrentUser(
                            user.getId(), user.getEmail(), role,
                            user.getPrenom() + " " + user.getNom()));
                }
            });
        } catch (Exception ignored) {}
    }

    private void sendError(HttpServletResponse response, HttpStatus status,
                           String code, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType("application/xml;charset=UTF-8");
        response.setCharacterEncoding("UTF-8");
        ApiError error = new ApiError(code, message, java.util.Collections.emptyList());
        try {
            String xml = xmlMapper.toXml(error);
            response.getWriter().write(xml);
        } catch (Exception e) {
            response.getWriter().write(
                    "<error><code>" + code + "</code><message>" + message + "</message></error>");
        }
    }
}
