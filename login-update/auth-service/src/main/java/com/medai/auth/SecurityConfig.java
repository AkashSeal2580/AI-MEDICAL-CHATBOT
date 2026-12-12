
package com.medai.auth;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

        @Bean
        SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

                return http
                                .csrf(csrf -> csrf.disable())

                                // Enable CORS before authentication processing
                                .cors(Customizer.withDefaults())

                                .authorizeHttpRequests(auth -> auth

                                                // Allow browser CORS preflight requests
                                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                                                // Public authentication endpoints
                                                .requestMatchers(
                                                                "/api/auth/register",
                                                                "/api/auth/login",
                                                                "/error")
                                                .permitAll()

                                                // Public health endpoints
                                                .requestMatchers(
                                                                "/actuator/health",
                                                                "/actuator/health/**")
                                                .permitAll()

                                                // Public Swagger documentation
                                                .requestMatchers(
                                                                "/swagger-ui.html",
                                                                "/swagger-ui/**",
                                                                "/v3/api-docs",
                                                                "/v3/api-docs/**")
                                                .permitAll()

                                                // Admin endpoints
                                                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                                                // All other endpoints require JWT
                                                .anyRequest().authenticated())

                                .oauth2ResourceServer(oauth -> oauth
                                                .jwt(jwt -> jwt
                                                                .jwtAuthenticationConverter(
                                                                                jwtAuthenticationConverter())))

                                .build();
        }

        // CORS configuration
        @Bean
        CorsConfigurationSource corsConfigurationSource(
                        @Value("${app.cors.allowed-origins:http://localhost:5173,https://medai-hybrid-84mopznq4-akashseal2580.vercel.app}") String allowedOrigins) {

                CorsConfiguration config = new CorsConfiguration();

                config.setAllowedOrigins(
                                Arrays.stream(allowedOrigins.split(","))
                                                .map(String::trim)
                                                .filter(origin -> !origin.isBlank())
                                                .toList());

                config.setAllowedMethods(
                                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

                // Allow headers requested by the browser
                config.setAllowedHeaders(List.of("*"));

                config.setExposedHeaders(List.of("Authorization"));

                config.setAllowCredentials(true);

                config.setMaxAge(3600L);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

                source.registerCorsConfiguration("/**", config);

                return source;
        }

        // JWT role conversion
        @Bean
        JwtAuthenticationConverter jwtAuthenticationConverter() {

                JwtGrantedAuthoritiesConverter authorities = new JwtGrantedAuthoritiesConverter();

                authorities.setAuthoritiesClaimName("roles");
                authorities.setAuthorityPrefix("");

                JwtAuthenticationConverter converter = new JwtAuthenticationConverter();

                converter.setJwtGrantedAuthoritiesConverter(authorities);

                return converter;
        }

        // JWT secret key
        @Bean
        SecretKey jwtSecretKey(@Value("${JWT_SECRET}") String secret) {

                if (secret == null || secret.isBlank()) {
                        throw new IllegalStateException("JWT_SECRET is missing.");
                }

                byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);

                if (bytes.length < 32) {
                        throw new IllegalStateException(
                                        "JWT_SECRET must contain at least 32 bytes.");
                }

                return new SecretKeySpec(bytes, "HmacSHA256");
        }

        // JWT encoder
        @Bean
        JwtEncoder jwtEncoder(SecretKey key) {
                return NimbusJwtEncoder.withSecretKey(key).build();
        }

        // JWT decoder
        @Bean
        JwtDecoder jwtDecoder(SecretKey key) {
                return NimbusJwtDecoder.withSecretKey(key).build();
        }

        // Password encryption
        @Bean
        PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder(12);
        }
}
