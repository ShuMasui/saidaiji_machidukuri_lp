package port

import (
	"context"

	domain "github.com/shumasui/saidaijimachidukuri_lp_v2/backend/internal/domain/latest_article"
)

// Repository defines the outbound port interface required by the latest_article app to talk to repo.
type Repository interface {
	Get(ctx context.Context) (*domain.LatestArticle, error)
}

// LatestArticleDTO represents the HTTP response DTO for the latest article endpoint.
type LatestArticleDTO struct {
	URL   string `json:"url"`
	Title string `json:"title,omitempty"`
}

// FromDomain converts a domain.LatestArticle entity into a LatestArticleDTO.
func FromDomain(entity *domain.LatestArticle) LatestArticleDTO {
	if entity == nil {
		return LatestArticleDTO{URL: ""}
	}
	return LatestArticleDTO{
		URL:   entity.URL,
		Title: entity.Title,
	}
}
