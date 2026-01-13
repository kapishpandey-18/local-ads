package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// RateLimitConfig holds configuration for rate limiting.
// TODO: Implement actual rate limiting with external store (Redis) or in-memory.
type RateLimitConfig struct {
	// RequestsPerMinute is the maximum number of requests per minute per IP.
	RequestsPerMinute int
	// BurstSize is the maximum burst size for token bucket algorithm.
	BurstSize int
	// ByUser enables rate limiting by authenticated user ID instead of IP.
	ByUser bool
}

// DefaultRateLimitConfig returns default rate limiting configuration per PRD.
func DefaultRateLimitConfig() RateLimitConfig {
	return RateLimitConfig{
		RequestsPerMinute: 100, // 100 req/min for public endpoints
		BurstSize:         10,
		ByUser:            false,
	}
}

// AuthenticatedRateLimitConfig returns rate limiting for authenticated endpoints.
func AuthenticatedRateLimitConfig() RateLimitConfig {
	return RateLimitConfig{
		RequestsPerMinute: 1000, // 1000 req/min for authenticated endpoints
		BurstSize:         50,
		ByUser:            true,
	}
}

// RateLimiter is a middleware that limits request rate.
// TODO: Implement actual rate limiting.
//
// Implementation options (choose one):
// 1. In-memory with golang.org/x/time/rate (single instance only)
// 2. Redis-based with go-redis/redis_rate (distributed, recommended)
// 3. Custom sliding window with PostgreSQL (database-backed)
//
// Example Redis implementation:
//
//	func RateLimiter(config RateLimitConfig, redisClient *redis.Client) gin.HandlerFunc {
//	    limiter := redis_rate.NewLimiter(redisClient)
//	    return func(c *gin.Context) {
//	        key := c.ClientIP()
//	        if config.ByUser {
//	            key = CurrentUserID(c).String()
//	        }
//	        res, err := limiter.Allow(c.Request.Context(), key, redis_rate.PerMinute(config.RequestsPerMinute))
//	        if err != nil {
//	            c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "rate limit check failed"})
//	            return
//	        }
//	        if res.Allowed == 0 {
//	            c.Header("Retry-After", fmt.Sprintf("%d", res.RetryAfter.Seconds()))
//	            c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{"error": "rate limit exceeded"})
//	            return
//	        }
//	        c.Next()
//	    }
//	}
func RateLimiter(config RateLimitConfig) gin.HandlerFunc {
	// TODO: Implement actual rate limiting
	// This is a placeholder that passes all requests through.
	return func(c *gin.Context) {
		// Placeholder: log rate limit config for debugging
		// In production, implement actual rate limiting here.
		c.Next()
	}
}

// IPRateLimiter limits requests by client IP address.
// Suitable for public endpoints like signup/login.
// TODO: Implement actual IP-based rate limiting.
func IPRateLimiter(requestsPerMinute int) gin.HandlerFunc {
	config := RateLimitConfig{
		RequestsPerMinute: requestsPerMinute,
		BurstSize:         requestsPerMinute / 10,
		ByUser:            false,
	}
	return RateLimiter(config)
}

// UserRateLimiter limits requests by authenticated user ID.
// Suitable for protected endpoints.
// TODO: Implement actual user-based rate limiting.
func UserRateLimiter(requestsPerMinute int) gin.HandlerFunc {
	config := RateLimitConfig{
		RequestsPerMinute: requestsPerMinute,
		BurstSize:         requestsPerMinute / 10,
		ByUser:            true,
	}
	return RateLimiter(config)
}

// RateLimitExceeded returns a standard 429 response.
func RateLimitExceeded(c *gin.Context, retryAfterSeconds int) {
	c.Header("Retry-After", string(rune(retryAfterSeconds)))
	c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
		"error":       "rate limit exceeded",
		"retry_after": retryAfterSeconds,
	})
}
