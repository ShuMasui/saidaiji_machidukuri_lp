package latest_article

import (
	"encoding/json"
	"log"
	"net/http"

	"github.com/shumasui/saidaijimachidukuri_lp_v2/backend/internal/app/latest_article/port"
)

// App handles HTTP requests for the latest_article feature using its port.
type App struct {
	repo port.Repository
}

// New creates a new latest_article App connected via port.Repository.
func New(r port.Repository) *App {
	return &App{repo: r}
}

// GetLatestArticle handles GET requests and returns the latest article DTO as JSON.
func (a *App) GetLatestArticle(w http.ResponseWriter, r *http.Request) {
	entity, err := a.repo.Get(r.Context())
	if err != nil {
		log.Printf("failed to get latest article: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	dto := port.FromDomain(entity)
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	_ = json.NewEncoder(w).Encode(dto)
}
