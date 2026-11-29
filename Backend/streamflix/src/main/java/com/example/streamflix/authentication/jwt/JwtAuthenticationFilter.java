package com.example.streamflix.authentication.jwt;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;



@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtAuthenticationFilter(JwtService jwtService, UserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

       String token = this.extractToken(request);

       if (token != null && SecurityContextHolder.getContext().getAuthentication() == null){
           try{

               String username = this.jwtService.extractUsername(token);
               UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
               if (this.jwtService.isTokenValid(token, userDetails)){
                   var authenticationToken = new UsernamePasswordAuthenticationToken(
                           userDetails, null, userDetails.getAuthorities());

                   authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                   SecurityContextHolder.getContext().setAuthentication(authenticationToken);
               }

           }catch (InvalidJwtException | UsernameNotFoundException ex) {
               // Bad or stale token: we don't fail the request here, we just leave it
               // unauthenticated. Whatever endpoint it's headed for will reject it with a
               // 401 if it actually required a logged-in user.
               SecurityContextHolder.clearContext();
           }
       }
        filterChain.doFilter(request, response);

    }

    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        String prefix = "Bearer ";

        if (header == null || !header.regionMatches(true, 0, prefix, 0, prefix.length())) {
            return null;
        }

        String token = header.substring(prefix.length()).trim();
        return token.isEmpty() ? null : token;
    }
}
