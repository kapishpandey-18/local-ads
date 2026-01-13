package users

import (
	"time"

	"github.com/google/uuid"
)

// User represents an API user that can log in to dashboards.
type User struct {
	ID           uuid.UUID `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	Role         string    `json:"role"`
	CreatedAt    time.Time `json:"createdAt"`
}
