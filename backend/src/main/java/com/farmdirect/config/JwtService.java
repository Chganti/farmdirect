package com.farmdirect.config;

import com.farmdirect.entity.User;
import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.util.*;
import java.util.function.Function;

@Service
public class JwtService {
  @Value("${app.jwt.secret}") private String secret;
  @Value("${app.jwt.expiration-ms}") private long expirationMs;

  public String generateToken(User user) {
    Map<String,Object> claims = Map.of("userId", user.getId(), "role", user.getRole().name(), "status", user.getStatus().name());
    return Jwts.builder()
      .claims(claims).subject(user.getEmail()).issuedAt(new Date())
      .expiration(new Date(System.currentTimeMillis() + expirationMs))
      .signWith(key()).compact();
  }

  public String extractUsername(String token) { return claim(token, Claims::getSubject); }
  public boolean isTokenValid(String token, UserDetails details) {
    return extractUsername(token).equals(details.getUsername()) && claim(token, Claims::getExpiration).after(new Date());
  }
  private <T> T claim(String token, Function<Claims,T> resolver) {
    return resolver.apply(Jwts.parser().verifyWith(key()).build().parseSignedClaims(token).getPayload());
  }
  private SecretKey key() { return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret)); }
}
