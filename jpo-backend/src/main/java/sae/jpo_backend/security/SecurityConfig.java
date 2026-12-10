package sae.jpo_backend.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final String allowedOrigins;

    public SecurityConfig(
            JwtAuthFilter jwtAuthFilter,
            @Value("${app.cors.allowed-origins}") String allowedOrigins
    ) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.allowedOrigins = allowedOrigins;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((req, res, authException) -> {
                            res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            res.setContentType("application/json");
                            res.getWriter().write("{\"error\":\"Authentification requise\"}");
                        })
                        .accessDeniedHandler((req, res, accessDeniedException) -> {
                            res.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            res.setContentType("application/json");
                            res.getWriter().write("{\"error\":\"Accès refusé : droits insuffisants\"}");
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        // Endpoints d'authentification publics + /error (pour afficher les vraies erreurs 400/404)
                        .requestMatchers(
                                "/error",
                                "/api/auth/register",
                                "/api/auth/verify-email",
                                "/api/auth/login",
                                "/api/auth/admin/login",
                                "/api/auth/verify-2fa"
                        ).permitAll()
                        // Endpoints publics de consultation du site & stats visites
                        .requestMatchers(HttpMethod.GET,
                                "/api/jpos/**",
                                "/api/centres-interet/**",
                                "/api/evenements/**",
                                "/api/salles/**",
                                "/api/formations/**",
                                "/api/parcours/**",
                                "/api/enseignements/**",
                                "/api/ressources/**",
                                "/api/commentaires/**"
                        ).permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/stats/visite").permitAll()
                        // Réservations de créneaux réservées strictement aux PARTICIPANTS
                        .requestMatchers("/api/reservations/**").hasRole("PARTICIPANT")
                          // Soumission du formulaire réservée strictement aux PARTICIPANTS
                        .requestMatchers(HttpMethod.POST, "/api/formulaires/*/soumissions").hasRole("PARTICIPANT")
                        // Espace Admin strictement réservé au rôle ADMIN
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        // Dépôt de commentaire réservé strictement aux PARTICIPANTS
                        .requestMatchers(HttpMethod.POST, "/api/commentaires").hasRole("PARTICIPANT")
                        // Tout le reste nécessite d'être connecté (PARTICIPANT ou ADMIN)
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        List<String> origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .toList();
        config.setAllowedOrigins(origins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
