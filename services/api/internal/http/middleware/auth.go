package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// Context keys for storing user info
const (
	UserIDKey = "userId"
	RoleKey   = "role"
)

// AuthClaims represent JWT payload with custom fields.
// Must match the claims structure used in users.AuthService.
type AuthClaims struct {
	UserID string `json:"userId"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

// AuthMiddleware validates JWT and enforces role-based access control.
// If allowedRoles is provided, the user's role must be in the list OR be "admin".
// Admin role has access to all protected routes per PRD.
//
// Usage:
//
//	r.Use(AuthMiddleware(secret))                           // Any authenticated user
//	r.Use(AuthMiddleware(secret, "advertiser"))             // Advertiser or admin
//	r.Use(AuthMiddleware(secret, "publisher"))              // Publisher or admin
//	r.Use(AuthMiddleware(secret, "admin"))                  // Admin only
//	r.Use(AuthMiddleware(secret, "advertiser", "publisher")) // Advertiser, publisher, or admin
func AuthMiddleware(secret string, allowedRoles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Extract Authorization header
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "missing token"})
			return
		}

		// Must be "Bearer <token>"
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "missing token"})
			return
		}

		tokenString := parts[1]
		if tokenString == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "missing token"})
			return
		}

		// Parse and validate JWT with HS256
		token, err := jwt.ParseWithClaims(tokenString, &AuthClaims{}, func(token *jwt.Token) (interface{}, error) {
			// Ensure the signing method is HS256
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, jwt.ErrSignatureInvalid
			}
			return []byte(secret), nil
		})

		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid token"})
			return
		}

		if !token.Valid {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid token"})
			return
		}

		// Extract claims
		claims, ok := token.Claims.(*AuthClaims)
		if !ok || claims.UserID == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid token claims"})
			return
		}

		// Parse user ID as UUID
		userID, err := uuid.Parse(claims.UserID)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid user id in token"})
			return
		}

		// Enforce role-based access control
		if len(allowedRoles) > 0 {
			// Admin role has access to all protected routes
			if claims.Role == "admin" {
				// Admin bypass - allowed
			} else {
				// Check if user's role is in allowed roles
				allowed := false
				for _, role := range allowedRoles {
					if claims.Role == role {
						allowed = true
						break
					}
				}
				if !allowed {
					c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "forbidden"})
					return
				}
			}
		}

		// Set user info in context for handlers
		c.Set(UserIDKey, userID)
		c.Set(RoleKey, claims.Role)

		c.Next()
	}
}

// CurrentUserID retrieves the authenticated user's ID from context.
// Returns uuid.Nil if not authenticated.
func CurrentUserID(c *gin.Context) uuid.UUID {
	val, exists := c.Get(UserIDKey)
	if !exists {
		return uuid.Nil
	}
	if id, ok := val.(uuid.UUID); ok {
		return id
	}
	return uuid.Nil
}

// CurrentRole retrieves the authenticated user's role from context.
// Returns empty string if not authenticated.
func CurrentRole(c *gin.Context) string {
	val, exists := c.Get(RoleKey)
	if !exists {
		return ""
	}
	if role, ok := val.(string); ok {
		return role
	}
	return ""
}

// IsAdmin checks if the current user has admin role.
func IsAdmin(c *gin.Context) bool {
	return CurrentRole(c) == "admin"
}

// IsAdvertiser checks if the current user has advertiser role.
func IsAdvertiser(c *gin.Context) bool {
	return CurrentRole(c) == "advertiser"
}

// IsPublisher checks if the current user has publisher role.
func IsPublisher(c *gin.Context) bool {
	return CurrentRole(c) == "publisher"
}
