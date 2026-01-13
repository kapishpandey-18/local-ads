package config

import (
	"fmt"
	"os"
	"sync"

	"github.com/joho/godotenv"
)

// Config holds runtime configuration for the server.
type Config struct {
	DatabaseURL string
	JWTSecret   string
	Port        string
}

var (
	cfg  *Config
	once sync.Once
)

// Load parses environment variables once and returns a Config.
func Load() (*Config, error) {
	var err error
	once.Do(func() {
		_ = godotenv.Load()
		cfg = &Config{
			DatabaseURL: getEnv("DATABASE_URL", "postgres://kridai:kridai_secret@localhost:5432/kridai_ads?sslmode=disable"),
			JWTSecret:   os.Getenv("JWT_SECRET"),
			Port:        getEnv("PORT", "8080"),
		}
		if cfg.JWTSecret == "" {
			err = fmt.Errorf("JWT_SECRET must be set")
		}
	})
	return cfg, err
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}
