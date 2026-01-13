package handlers

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"kridaiads.local/backend/internal/domain/users"
	"kridaiads.local/backend/internal/http/middleware"
)

// AuthHandler manages signup/login endpoints.
type AuthHandler struct {
	authService *users.AuthService
}

// NewAuthHandler creates an AuthHandler with the given service.
func NewAuthHandler(authService *users.AuthService) *AuthHandler {
	return &AuthHandler{
		authService: authService,
	}
}

// signupRequest represents the signup request body.
type signupRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Role     string `json:"role" binding:"required"`
}

// signupResponse represents the signup response body.
// Returns the created user with id, email, role, createdAt per PRD.
type signupResponse struct {
	ID        string `json:"id"`
	Email     string `json:"email"`
	Role      string `json:"role"`
	CreatedAt string `json:"createdAt"`
}

// loginRequest represents the login request body.
type loginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// loginResponse represents the login response body.
type loginResponse struct {
	Token string       `json:"token"`
	User  userResponse `json:"user"`
}

// userResponse is the user object returned in login response.
type userResponse struct {
	ID    string `json:"id"`
	Email string `json:"email"`
	Role  string `json:"role"`
}

// RegisterRoutes maps auth endpoints.
func (h *AuthHandler) RegisterRoutes(r *gin.RouterGroup) {
	// TODO: Add rate limiting middleware here
	// Example: r.Use(ratelimit.New(ratelimit.Config{Rate: 10, Period: time.Minute}))
	r.POST("/signup", h.SignUp)
	r.POST("/login", h.Login)
}

// SignUp handles user registration.
// POST /api/auth/signup
// Request: { "email": "user@example.com", "password": "secret123", "role": "advertiser" }
// Response (201): { "id": "uuid", "email": "user@example.com", "role": "advertiser", "createdAt": "2026-01-13T10:00:00Z" }
// Errors:
//   - 400: validation errors, email already exists, invalid role
//   - 500: internal server error
func (h *AuthHandler) SignUp(c *gin.Context) {
	var req signupRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, err := h.authService.Signup(c.Request.Context(), req.Email, req.Password, req.Role)
	if err != nil {
		// Map domain errors to HTTP status codes
		switch {
		case errors.Is(err, users.ErrInvalidEmail):
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid email format"})
		case errors.Is(err, users.ErrPasswordTooShort):
			c.JSON(http.StatusBadRequest, gin.H{"error": "password must be at least 6 characters"})
		case errors.Is(err, users.ErrInvalidRole):
			c.JSON(http.StatusBadRequest, gin.H{"error": "role must be admin, advertiser, or publisher"})
		case errors.Is(err, users.ErrEmailAlreadyExists):
			c.JSON(http.StatusBadRequest, gin.H{"error": "email already exists"})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create user"})
		}
		return
	}

	// Return created user per PRD
	c.JSON(http.StatusCreated, signupResponse{
		ID:        user.ID.String(),
		Email:     user.Email,
		Role:      user.Role,
		CreatedAt: user.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
	})
}

// Login authenticates user and returns JWT token.
// POST /api/auth/login
// Request: { "email": "user@example.com", "password": "secret123" }
// Response (200): { "token": "jwt...", "user": { "id": "uuid", "email": "user@example.com", "role": "advertiser" } }
// Errors:
//   - 400: validation errors
//   - 401: invalid credentials
//   - 500: internal server error
func (h *AuthHandler) Login(c *gin.Context) {
	var req loginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	resp, err := h.authService.Login(c.Request.Context(), req.Email, req.Password)
	if err != nil {
		if errors.Is(err, users.ErrInvalidCredentials) {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "authentication failed"})
		return
	}

	c.JSON(http.StatusOK, loginResponse{
		Token: resp.Token,
		User: userResponse{
			ID:    resp.User.ID.String(),
			Email: resp.User.Email,
			Role:  resp.User.Role,
		},
	})
}

// MustGetUserID helper for handlers to get the current user ID from context.
func MustGetUserID(c *gin.Context) uuid.UUID {
	return middleware.CurrentUserID(c)
}

// MustGetRole helper for handlers to get the current user role from context.
func MustGetRole(c *gin.Context) string {
	return middleware.CurrentRole(c)
}
