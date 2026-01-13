package users

import (
	"context"
	"errors"
	"fmt"
	"net/mail"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// Errors returned by AuthService
var (
	ErrInvalidEmail       = errors.New("invalid email format")
	ErrPasswordTooShort   = errors.New("password must be at least 6 characters")
	ErrInvalidRole        = errors.New("role must be admin, advertiser, or publisher")
	ErrEmailAlreadyExists = errors.New("email already exists")
	ErrInvalidCredentials = errors.New("invalid credentials")
)

// Constants per PRD requirements
const (
	JWTExpiryHours = 24
	BcryptCost     = 12
)

// ValidRoles defines allowed user roles
var ValidRoles = map[string]bool{
	"admin":      true,
	"advertiser": true,
	"publisher":  true,
}

// AuthClaims represent JWT payload with custom fields.
type AuthClaims struct {
	UserID string `json:"userId"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

// LoginResponse is returned on successful login.
type LoginResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}

// AuthService handles authentication business logic.
type AuthService struct {
	repo      *Repository
	jwtSecret string
}

// NewAuthService creates an AuthService instance.
func NewAuthService(repo *Repository, jwtSecret string) *AuthService {
	return &AuthService{
		repo:      repo,
		jwtSecret: jwtSecret,
	}
}

// Signup creates a new user account.
// Validates input, normalizes email to lowercase, hashes password with bcrypt cost 12.
func (s *AuthService) Signup(ctx context.Context, email, password, role string) (*User, error) {
	// Validate email format
	if _, err := mail.ParseAddress(email); err != nil {
		return nil, ErrInvalidEmail
	}

	// Validate password length
	if len(password) < 6 {
		return nil, ErrPasswordTooShort
	}

	// Normalize and validate role
	role = strings.ToLower(strings.TrimSpace(role))
	if !ValidRoles[role] {
		return nil, ErrInvalidRole
	}

	// Normalize email to lowercase for case-insensitive lookups
	normalizedEmail := strings.ToLower(strings.TrimSpace(email))

	// Hash password with bcrypt cost 12 per PRD
	hash, err := bcrypt.GenerateFromPassword([]byte(password), BcryptCost)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %w", err)
	}

	user := &User{
		Email:        normalizedEmail,
		PasswordHash: string(hash),
		Role:         role,
	}

	// Insert user; repository handles unique constraint violation
	if err := s.repo.Create(ctx, user); err != nil {
		// Check if it's a unique constraint violation (email already exists)
		if strings.Contains(err.Error(), "unique") || strings.Contains(err.Error(), "duplicate") {
			return nil, ErrEmailAlreadyExists
		}
		return nil, fmt.Errorf("failed to create user: %w", err)
	}

	return user, nil
}

// Login authenticates user and returns JWT token + user info.
// JWT expires in 24 hours per PRD.
func (s *AuthService) Login(ctx context.Context, email, password string) (*LoginResponse, error) {
	// Normalize email to lowercase for lookup
	normalizedEmail := strings.ToLower(strings.TrimSpace(email))

	// Fetch user by email
	user, err := s.repo.FindByEmail(ctx, normalizedEmail)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return nil, ErrInvalidCredentials
		}
		return nil, fmt.Errorf("failed to find user: %w", err)
	}

	// Verify password
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)); err != nil {
		return nil, ErrInvalidCredentials
	}

	// Generate JWT with 24-hour expiry per PRD
	now := time.Now()
	claims := AuthClaims{
		UserID: user.ID.String(),
		Role:   user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   user.ID.String(),
			ExpiresAt: jwt.NewNumericDate(now.Add(JWTExpiryHours * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(now),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signedToken, err := token.SignedString([]byte(s.jwtSecret))
	if err != nil {
		return nil, fmt.Errorf("failed to sign token: %w", err)
	}

	return &LoginResponse{
		Token: signedToken,
		User:  user,
	}, nil
}
